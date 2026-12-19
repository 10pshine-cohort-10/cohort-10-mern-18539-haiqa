import 'dotenv/config';
import { expect } from 'chai';
import request from 'supertest';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const { default: createApp } = await import('../src/app.js');
const { default: User } = await import('../src/models/User.js');
const { default: Note } = await import('../src/models/Note.js');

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
});
