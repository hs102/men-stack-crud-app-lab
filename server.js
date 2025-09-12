require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');

const Plant = require('./models/plant');

const app = express();
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/men-lab';
mongoose
    .connect(mongoURI)
    .then(() => console.log('MongoDB connected'))
    .catch((err) => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.redirect('/plants');
});

app.get('/test', (req, res) => {
    res.send('Server is running');
});

app.get('/plants', async (req, res) => {
    const plants = await Plant.find().lean();
    res.render('plants/index', { plants });
});

app.get('/plants/new', (req, res) => {
    res.render('plants/new');
});

app.post('/plants', async (req, res) => {
    try {
        await Plant.create(req.body);
        res.redirect('/plants');
    } catch (err) {
        console.error(err);
        res.status(400).send('Error creating plant');
    }
});

app.get('/plants/:id', async (req, res) => {
    try {
        const plant = await Plant.findById(req.params.id).lean();
        if (!plant) return res.status(404).send('Plant not found');
        res.render('plants/show', { plant });
    } catch (err) {
        console.error(err);
        res.status(400).send('Invalid ID');
    }
});

app.get('/plants/:id/edit', async (req, res) => {
    try {
        const plant = await Plant.findById(req.params.id).lean();
        if (!plant) return res.status(404).send('Plant not found');
        res.render('plants/edit', { plant });
    } catch (err) {
        console.error(err);
        res.status(400).send('Invalid ID');
    }
});

app.put('/plants/:id', async (req, res) => {
    try {
        await Plant.findByIdAndUpdate(req.params.id, req.body, { runValidators: true });
        res.redirect(`/plants/${req.params.id}`);
    } catch (err) {
        console.error(err);
        res.status(400).send('Error updating plant');
    }
});

app.delete('/plants/:id', async (req, res) => {
    try {
        await Plant.findByIdAndDelete(req.params.id);
        res.redirect('/plants');
    } catch (err) {
        console.error(err);
        res.status(400).send('Error deleting plant');
    }
});

app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});

