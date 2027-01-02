import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ImportExport from '../src/components/ImportExport';
import { exportNotes, importNotes } from '../src/api/notes';

jest.mock('../src/api/notes', () => ({
  exportNotes: jest.fn(),
  importNotes: jest.fn(),
}));

const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

function wordFile(name = 'notes.docx', size = 10) {
  return new File(['x'.repeat(size)], name, { type: DOCX_TYPE });
}

describe('ImportExport', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    URL.createObjectURL = jest.fn(() => 'blob:notes');
    URL.revokeObjectURL = jest.fn();
  });

  it('imports a Word file and refreshes the list', async () => {
    const user = userEvent.setup();
    const onImported = jest.fn();
    importNotes.mockResolvedValue(2);
    render(<ImportExport onImported={onImported} />);
    const file = wordFile();

    await user.upload(screen.getByLabelText('Import Word file'), file);

    expect(importNotes).toHaveBeenCalledWith(file);
    expect(await screen.findByRole('status')).toHaveTextContent('Imported 2 notes');
    expect(onImported).toHaveBeenCalled();
  });

  it('only accepts Word files', async () => {
    const user = userEvent.setup({ applyAccept: false });
    render(<ImportExport onImported={jest.fn()} />);

    await user.upload(screen.getByLabelText('Import Word file'), new File(['{}'], 'notes.json'));

    expect(await screen.findByRole('alert')).toHaveTextContent('Please choose a Word (.docx) file');
    expect(importNotes).not.toHaveBeenCalled();
  });

  it('refuses files over 5 MB', async () => {
    const user = userEvent.setup();
    render(<ImportExport onImported={jest.fn()} />);

    await user.upload(screen.getByLabelText('Import Word file'), wordFile('big.docx', 5 * 1024 * 1024 + 1));

    expect(await screen.findByRole('alert')).toHaveTextContent('The file is too big (5 MB max)');
    expect(importNotes).not.toHaveBeenCalled();
  });

  it('shows the server error when the import is rejected', async () => {
    const user = userEvent.setup();
    importNotes.mockRejectedValue(new Error('This file could not be read as a Word document'));
    render(<ImportExport onImported={jest.fn()} />);

    await user.upload(screen.getByLabelText('Import Word file'), wordFile());

    expect(await screen.findByRole('alert')).toHaveTextContent('This file could not be read as a Word document');
  });

  it('downloads the notes as a Word file', async () => {
    const user = userEvent.setup();
    const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    exportNotes.mockResolvedValue(new Blob(['docx']));
    render(<ImportExport onImported={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Export to Word' }));

    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    expect(click.mock.contexts[0].download).toMatch(/^leafnote-notes-\d{4}-\d{2}-\d{2}\.docx$/);
    expect(await screen.findByRole('status')).toHaveTextContent('Your notes were downloaded as a Word file');
    click.mockRestore();
  });
});
