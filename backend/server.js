const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = 5000;
const FILE_PATH = 'notes.txt';

app.use(cors());
app.use(bodyParser.json());


app.get('/notes', (req, res) => {
  try {
    if (!fs.existsSync(FILE_PATH)) {
      return res.json([]); 
    }
    const data = fs.readFileSync(FILE_PATH, 'utf-8');
    const notes = data ? data.split('\n').filter(line => line.trim() !== '') : [];
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: 'Error reading notes' });
  }
});

app.post('/notes', (req, res) => {
  const { text } = req.body;
  if (!text || text.trim() === '') {
    return res.status(400).json({ error: 'Note text is required' });
  }

  try {
    fs.appendFileSync(FILE_PATH, text.trim() + '\n'); 
    res.json({ message: 'Note added' });
  } catch (err) {
    res.status(500).json({ error: 'Error writing note' });
  }
});
// ✅ Delete a note
app.delete('/notes/:id', (req, res) => {
  try {
    if (!fs.existsSync(FILE_PATH)) return res.json([]);

    const data = fs.readFileSync(FILE_PATH, 'utf-8');
    let notes = data ? data.split('\n').filter(line => line.trim() !== '') : [];

    const index = parseInt(req.params.id, 10);
    if (isNaN(index) || index < 0 || index >= notes.length) {
      return res.status(400).json({ error: 'Invalid index' });
    }

    notes.splice(index, 1); // remove note
    fs.writeFileSync(FILE_PATH, notes.join('\n') + '\n');

    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Error deleting note' });
  }
});

// ✅ Edit (update) a note
app.put('/notes/:id', (req, res) => {
  const { text } = req.body;
  if (!text || text.trim() === '') {
    return res.status(400).json({ error: 'Note text is required' });
  }

  try {
    if (!fs.existsSync(FILE_PATH)) return res.json([]);

    const data = fs.readFileSync(FILE_PATH, 'utf-8');
    let notes = data ? data.split('\n').filter(line => line.trim() !== '') : [];

    const index = parseInt(req.params.id, 10);
    if (isNaN(index) || index < 0 || index >= notes.length) {
      return res.status(400).json({ error: 'Invalid index' });
    }

    notes[index] = text.trim(); // update
    fs.writeFileSync(FILE_PATH, notes.join('\n') + '\n');

    res.json({ message: 'Note updated' });
  } catch (err) {
    res.status(500).json({ error: 'Error updating note' });
  }
});


app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
