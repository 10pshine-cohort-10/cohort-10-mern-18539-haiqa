import 'dotenv/config';
import { expect } from 'chai';
import request from 'supertest';
import mongoose from 'mongoose';
import HTMLtoDOCX from '@turbodocx/html-to-docx';
import JSZip from 'jszip';

process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const { default: createApp } = await import('../src/app.js');
const { default: User } = await import('../src/models/User.js');
const { default: Note } = await import('../src/models/Note.js');
const { notesToDocx, docxToNotes, DOCX_MIME } = await import('../src/utils/wordDocs.js');

const app = createApp();

function dbName(uri) {
  const match = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^/?]*)/);
  if (!match) return '';
  try {
    return decodeURIComponent(match[1]).toLowerCase();
  } catch {
    return '';
  }
}

async function signUp(name, email) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: 'secret123' });
  return { token: res.body.token, id: res.body.user._id };
}

describe('Notes API', () => {
  let alice;
  let bob;

  function asAlice(req) {
    return req.set('Authorization', `Bearer ${alice.token}`);
  }

  async function createNoteFor(user, title = 'My note') {
    const res = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${user.token}`)
      .send({ title, content: 'Some text' });
    return res.body.note;
  }

  before(async () => {
    const uri = process.env.MONGODB_TEST_URI;
    if (!uri) {
      throw new Error('MONGODB_TEST_URI is missing. Add a separate test database to backend/.env');
    }
    if (uri === process.env.MONGODB_URI) {
      throw new Error('MONGODB_TEST_URI must be different from MONGODB_URI, because tests delete data');
    }

    await mongoose.connect(uri);
    const testDb = mongoose.connection.name.toLowerCase();
    const mainDb = dbName(process.env.MONGODB_URI || '') || 'test';
    if (!testDb.includes('test') || testDb === mainDb) {
      throw new Error(
        'MONGODB_TEST_URI must select a dedicated test database whose name contains "test", for example leafnote-test',
      );
    }

    await User.init();
  });

  beforeEach(async () => {
    await Note.deleteMany({});
    await User.deleteMany({});
    alice = await signUp('Alice', 'alice@example.com');
    bob = await signUp('Bob', 'bob@example.com');
  });

  after(async () => {
    await mongoose.disconnect();
  });

  it('rejects requests without a token', async () => {
    const res = await request(app).get('/api/notes');

    expect(res.status).to.equal(401);
  });

  describe('POST /api/notes', () => {
    it('creates a note owned by the logged-in user', async () => {
      const res = await asAlice(request(app).post('/api/notes')).send({
        title: 'Shopping list',
        content: 'Milk',
      });

      expect(res.status).to.equal(201);
      expect(res.body.note.title).to.equal('Shopping list');
      expect(res.body.note.user).to.equal(alice.id);
    });

    it('ignores a user id sent in the body', async () => {
      const res = await asAlice(request(app).post('/api/notes')).send({
        title: 'Sneaky',
        user: bob.id,
      });

      expect(res.status).to.equal(201);
      expect(res.body.note.user).to.equal(alice.id);
    });

    it('rejects a note without a title', async () => {
      const res = await asAlice(request(app).post('/api/notes')).send({ content: 'No title' });

      expect(res.status).to.equal(400);
    });
  });

  describe('GET /api/notes', () => {
    it("returns only the user's own notes", async () => {
      await createNoteFor(alice, 'Alice note');
      await createNoteFor(bob, 'Bob note');

      const res = await asAlice(request(app).get('/api/notes'));

      expect(res.status).to.equal(200);
      expect(res.body.notes).to.have.length(1);
      expect(res.body.notes[0].title).to.equal('Alice note');
    });
  });

  describe('GET /api/notes/:id', () => {
    it('returns your own note', async () => {
      const note = await createNoteFor(alice);
      const res = await asAlice(request(app).get(`/api/notes/${note._id}`));

      expect(res.status).to.equal(200);
      expect(res.body.note._id).to.equal(note._id);
    });

    it("returns 404 for someone else's note", async () => {
      const bobNote = await createNoteFor(bob);
      const res = await asAlice(request(app).get(`/api/notes/${bobNote._id}`));

      expect(res.status).to.equal(404);
    });

    it('returns 404 for an invalid id', async () => {
      const res = await asAlice(request(app).get('/api/notes/not-an-id'));

      expect(res.status).to.equal(404);
    });
  });

  describe('PUT /api/notes/:id', () => {
    it('updates your own note', async () => {
      const note = await createNoteFor(alice);
      const res = await asAlice(request(app).put(`/api/notes/${note._id}`)).send({
        title: 'Updated title',
      });

      expect(res.status).to.equal(200);
      expect(res.body.note.title).to.equal('Updated title');
      expect(res.body.note.content).to.equal('Some text');
    });

    it("cannot update someone else's note", async () => {
      const bobNote = await createNoteFor(bob, 'Bob original');
      const res = await asAlice(request(app).put(`/api/notes/${bobNote._id}`)).send({
        title: 'Hacked',
      });

      expect(res.status).to.equal(404);
      const unchanged = await Note.findById(bobNote._id);
      expect(unchanged.title).to.equal('Bob original');
    });

    it('rejects an empty update', async () => {
      const note = await createNoteFor(alice);
      const res = await asAlice(request(app).put(`/api/notes/${note._id}`)).send({});

      expect(res.status).to.equal(400);
    });
  });

  describe('DELETE /api/notes/:id', () => {
    it('deletes your own note', async () => {
      const note = await createNoteFor(alice);
      const res = await asAlice(request(app).delete(`/api/notes/${note._id}`));

      expect(res.status).to.equal(200);
      expect(await Note.findById(note._id)).to.equal(null);
    });

    it("cannot delete someone else's note", async () => {
      const bobNote = await createNoteFor(bob);
      const res = await asAlice(request(app).delete(`/api/notes/${bobNote._id}`));

      expect(res.status).to.equal(404);
      expect(await Note.findById(bobNote._id)).to.not.equal(null);
    });
  });
  describe('GET /api/notes?search=', () => {
    beforeEach(async () => {
      await asAlice(request(app).post('/api/notes')).send({ title: 'Shopping list', content: 'Milk and eggs' });
      await asAlice(request(app).post('/api/notes')).send({ title: 'Ideas', content: 'Build a garden' });
      await asAlice(request(app).post('/api/notes')).send({ title: 'Maths (week 2)', content: '' });
      await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${bob.token}`)
        .send({ title: 'Bob shopping', content: 'Bread' });
    });

    async function search(term) {
      const res = await asAlice(request(app).get('/api/notes').query({ search: term }));
      return res.body.notes.map((note) => note.title);
    }

    it('finds notes by title', async () => {
      expect(await search('shopping')).to.deep.equal(['Shopping list']);
    });

    it('finds notes by content', async () => {
      expect(await search('garden')).to.deep.equal(['Ideas']);
    });

    it('ignores upper and lower case', async () => {
      expect(await search('MILK')).to.deep.equal(['Shopping list']);
    });

    it("never returns someone else's notes", async () => {
      expect(await search('bread')).to.deep.equal([]);
    });

    it('treats special characters as plain text', async () => {
      expect(await search('(week')).to.deep.equal(['Maths (week 2)']);
    });

    it('returns all notes when the search is empty', async () => {
      expect(await search('  ')).to.have.length(3);
    });
  });
  describe('rich text content', () => {
    it('keeps formatting but removes scripts and unsafe links', async () => {
      const res = await asAlice(request(app).post('/api/notes')).send({
        title: 'Formatted',
        content:
          '<p><strong>Bold</strong> text</p><script>alert(1)</script><a href="javascript:alert(1)">bad</a>',
      });

      expect(res.status).to.equal(201);
      expect(res.body.note.content).to.include('<strong>Bold</strong>');
      expect(res.body.note.content).to.not.include('<script');
      expect(res.body.note.content).to.not.include('javascript:');
    });

    it('searches the text, not the HTML tags', async () => {
      await asAlice(request(app).post('/api/notes')).send({
        title: 'Recipe',
        content: '<p><strong>Mango</strong> smoothie</p>',
      });

      const byWord = await asAlice(request(app).get('/api/notes').query({ search: 'mango smoothie' }));
      const byTag = await asAlice(request(app).get('/api/notes').query({ search: 'strong' }));

      expect(byWord.body.notes).to.have.length(1);
      expect(byTag.body.notes).to.have.length(0);
    });
  });

  describe('sorting and filtering', () => {
    it('sorts by title, newest and oldest', async () => {
      for (const title of ['banana', 'Apple', 'cherry']) {
        await createNoteFor(alice, title);
        await new Promise((resolve) => setTimeout(resolve, 15));
      }

      const byTitle = await asAlice(request(app).get('/api/notes?sort=title'));
      const oldest = await asAlice(request(app).get('/api/notes?sort=oldest'));
      const newest = await asAlice(request(app).get('/api/notes'));

      expect(byTitle.body.notes.map((n) => n.title)).to.deep.equal(['Apple', 'banana', 'cherry']);
      expect(oldest.body.notes[0].title).to.equal('banana');
      expect(newest.body.notes[0].title).to.equal('cherry');
    });

    it('filters notes edited in the last week', async () => {
      const recent = await createNoteFor(alice, 'Recent');
      const old = await createNoteFor(alice, 'Old');
      const ancient = await createNoteFor(alice, 'Ancient');
      const twentyDaysAgo = new Date(Date.now() - 20 * 24 * 60 * 60 * 1000);
      const fortyDaysAgo = new Date(Date.now() - 40 * 24 * 60 * 60 * 1000);
      await Note.collection.updateOne(
        { _id: new mongoose.Types.ObjectId(old._id) },
        { $set: { updatedAt: twentyDaysAgo } },
      );
      await Note.collection.updateOne(
        { _id: new mongoose.Types.ObjectId(ancient._id) },
        { $set: { updatedAt: fortyDaysAgo } },
      );

      const week = await asAlice(request(app).get('/api/notes?period=week'));
      const month = await asAlice(request(app).get('/api/notes?period=month'));

      expect(week.body.notes.map((n) => n._id)).to.deep.equal([recent._id]);
      expect(month.body.notes.map((n) => n._id).sort()).to.deep.equal([recent._id, old._id].sort());
    });

    it('ignores unknown sort and period values', async () => {
      await createNoteFor(alice, 'One');
      const res = await asAlice(request(app).get('/api/notes?sort=__proto__&period=constructor'));

      expect(res.status).to.equal(200);
      expect(res.body.notes).to.have.length(1);
    });
  });

  describe('colours, pinning and checklists', () => {
    it('gives new notes the green colour and lets you pick another', async () => {
      const plain = await createNoteFor(alice, 'Plain');
      const res = await asAlice(request(app).post('/api/notes')).send({ title: 'Blue one', color: 'blue' });

      expect(plain.color).to.equal('green');
      expect(plain.pinned).to.equal(false);
      expect(res.status).to.equal(201);
      expect(res.body.note.color).to.equal('blue');
    });

    it('rejects an unknown colour or a pinned value that is not true or false', async () => {
      const note = await createNoteFor(alice);

      const badColor = await asAlice(request(app).put(`/api/notes/${note._id}`)).send({ color: 'orange' });
      const badPinned = await asAlice(request(app).put(`/api/notes/${note._id}`)).send({ pinned: 'yes' });

      expect(badColor.status).to.equal(400);
      expect(badColor.body.errors[0]).to.include('Color must be one of');
      expect(badPinned.status).to.equal(400);
      expect(badPinned.body.errors).to.include('Pinned must be true or false');
    });

    it('lists pinned notes first, whatever the sort', async () => {
      await createNoteFor(alice, 'Apple');
      const banana = await createNoteFor(alice, 'Banana');
      await createNoteFor(alice, 'Cherry');
      await asAlice(request(app).put(`/api/notes/${banana._id}`)).send({ pinned: true });

      const byTitle = await asAlice(request(app).get('/api/notes?sort=title'));
      const newest = await asAlice(request(app).get('/api/notes'));

      expect(byTitle.body.notes.map((n) => n.title)).to.deep.equal(['Banana', 'Apple', 'Cherry']);
      expect(newest.body.notes[0].title).to.equal('Banana');
    });

    it('does not change the edited time when a note is only pinned', async () => {
      const note = await createNoteFor(alice);

      const res = await asAlice(request(app).put(`/api/notes/${note._id}`)).send({ pinned: true });

      expect(res.status).to.equal(200);
      expect(res.body.note.pinned).to.equal(true);
      expect(res.body.note.updatedAt).to.equal(note.updatedAt);
    });

    it('filters notes by colour', async () => {
      await asAlice(request(app).post('/api/notes')).send({ title: 'Work', color: 'blue' });
      await asAlice(request(app).post('/api/notes')).send({ title: 'Home', color: 'pink' });

      const blue = await asAlice(request(app).get('/api/notes?color=blue'));
      const unknown = await asAlice(request(app).get('/api/notes?color=orange'));

      expect(blue.body.notes.map((n) => n.title)).to.deep.equal(['Work']);
      expect(unknown.body.notes).to.have.length(2);
    });

    it('keeps checklists and whether each item is ticked', async () => {
      const content =
        '<ul data-type="taskList"><li data-type="taskItem" data-checked="true">' +
        '<label><input type="checkbox" checked></label><div><p>Milk</p></div></li></ul>';

      const res = await asAlice(request(app).post('/api/notes')).send({ title: 'List', content });

      expect(res.body.note.content).to.equal(
        '<ul data-type="taskList"><li data-type="taskItem" data-checked="true"><p>Milk</p></li></ul>',
      );
      expect(res.body.note.contentText).to.equal('Milk');
    });
  });

  describe('Word export and import', () => {
    function importWord(buffer, title) {
      const req = asAlice(request(app).post('/api/notes/import'));
      if (title) req.query({ title });
      return req.set('Content-Type', DOCX_MIME).send(buffer);
    }

    it('exports only your own notes as a Word file', async () => {
      await createNoteFor(alice, 'Alice note');
      await createNoteFor(bob, 'Bob note');

      const res = await asAlice(request(app).get('/api/notes/export')).responseType('blob');
      const notes = await docxToNotes(res.body);

      expect(res.status).to.equal(200);
      expect(res.headers['content-type']).to.include(DOCX_MIME);
      expect(res.headers['content-disposition']).to.include('leafnote-notes.docx');
      expect(notes.map((n) => n.title)).to.deep.equal(['Alice note']);
    });

    it('exports a single note, but not someone else\'s', async () => {
      const mine = await createNoteFor(alice, 'Mine');
      const theirs = await createNoteFor(bob, 'Theirs');

      const own = await asAlice(request(app).get(`/api/notes/${mine._id}/export`)).responseType('blob');
      const other = await asAlice(request(app).get(`/api/notes/${theirs._id}/export`));

      expect(own.status).to.equal(200);
      expect((await docxToNotes(own.body)).map((n) => n.title)).to.deep.equal(['Mine']);
      expect(other.status).to.equal(404);
    });

    it('imports every heading in a Word file as its own note and keeps formatting', async () => {
      const file = await notesToDocx([
        { title: 'Shopping', content: '<p><strong>Milk</strong> and eggs</p>' },
        { title: 'Ideas', content: '<h1>Garden</h1><ul><li><p>Roses</p></li></ul>' },
      ]);

      const res = await importWord(file);
      const notes = await Note.find({ user: alice.id }).sort({ title: 1 });

      expect(res.status).to.equal(201);
      expect(res.body.imported).to.equal(2);
      expect(notes.map((n) => n.title)).to.deep.equal(['Ideas', 'Shopping']);
      expect(notes[0].content).to.include('<h1>Garden</h1>');
      expect(notes[1].content).to.include('<strong>Milk</strong>');
      expect(notes[1].contentText).to.equal('Milk and eggs');
      expect(await Note.countDocuments({ user: bob.id })).to.equal(0);
    });

    it('uses the file name as the title when the file has no headings', async () => {
      const file = await HTMLtoDOCX('<p>Just some text</p>');

      const res = await importWord(file, 'Meeting notes');
      const notes = await Note.find({ user: alice.id });

      expect(res.status).to.equal(201);
      expect(notes).to.have.length(1);
      expect(notes[0].title).to.equal('Meeting notes');
      expect(notes[0].contentText).to.equal('Just some text');
    });

    it('rejects a Word file with no text', async () => {
      const res = await importWord(await notesToDocx([]));

      expect(res.status).to.equal(400);
      expect(res.body.message).to.equal('This Word file has no text to import');
    });

    it('rejects files that are not Word documents', async () => {
      const notZip = await importWord(Buffer.from('just some text'));
      const brokenZip = await importWord(Buffer.from('PK not really a docx'));
      const noFile = await asAlice(request(app).post('/api/notes/import')).send({ notes: [] });

      expect(notZip.status).to.equal(400);
      expect(notZip.body.errors[0]).to.equal('Only Word (.docx) files can be imported');
      expect(brokenZip.status).to.equal(400);
      expect(brokenZip.body.message).to.equal('This file could not be read as a Word document');
      expect(noFile.status).to.equal(400);
      expect(await Note.countDocuments()).to.equal(0);
    });

    it('rejects a Word file that expands to a huge size, but accepts the same file without it', async () => {
      const valid = await notesToDocx([{ title: 'Small', content: '<p>Hello</p>' }]);

      const zip = await JSZip.loadAsync(valid);
      zip.file('word/padding.bin', 'a'.repeat(25 * 1024 * 1024));
      const bloated = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });

      const okRes = await importWord(valid);
      expect(okRes.status).to.equal(201);
      await Note.deleteMany({});

      const bloatedRes = await importWord(bloated);

      expect(bloated.length).to.be.lessThan(1024 * 1024);
      expect(bloatedRes.status).to.equal(400);
      expect(await Note.countDocuments()).to.equal(0);
    });

    it('needs a login to export or import', async () => {
      const exported = await request(app).get('/api/notes/export');
      const imported = await request(app)
        .post('/api/notes/import')
        .set('Content-Type', DOCX_MIME)
        .send(Buffer.from('PK'));

      expect(exported.status).to.equal(401);
      expect(imported.status).to.equal(401);
    });

    it('survives a zip entry that declares a smaller size than it really has', async () => {
      const valid = await notesToDocx([{ title: 'Small', content: '<p>Hello</p>' }]);
      const zip = await JSZip.loadAsync(valid);
      zip.file('word/padding.bin', 'a'.repeat(25 * 1024 * 1024));
      const lying = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
      const signature = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
      let offset = lying.indexOf(signature);
      while (offset !== -1) {
        const nameLength = lying.readUInt16LE(offset + 28);
        const name = lying.toString('utf8', offset + 46, offset + 46 + nameLength);
        if (name === 'word/padding.bin') lying.writeUInt32LE(10, offset + 24);
        offset = lying.indexOf(signature, offset + 4);
      }

      const res = await importWord(lying);
      await new Promise((resolve) => setTimeout(resolve, 500));
      const after = await importWord(valid);

      expect(res.status).to.equal(400);
      expect(after.status).to.equal(201);
    });
  });
});
