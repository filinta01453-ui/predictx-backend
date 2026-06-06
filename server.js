const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = 3000;

// Tarayıcı engelini (CORS) tamamen ortadan kaldırıyoruz
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'X-Auth-Token']
}));

app.use(express.json());

// 1. ADIM: Günün maçlarını çeken güvenli tünel
app.get('/api/matches', async (req, res) => {
    const token = req.headers['x-auth-token'];
    if (!token) return res.status(400).json({ error: 'API Token gerekli kanka.' });

    try {
        const response = await axios.get('https://api.football-data.org/v4/matches', {
            headers: { 'X-Auth-Token': token }
        });
        res.json(response.data);
    } catch (error) {
        res.status(error.response?.status || 500).json({ 
            error: 'Football-Data API hatası veya geçersiz token.',
            details: error.message 
        });
    }
});

// 2. ADIM: Lig puan durumunu (Ev/Deplasman ayrıntılı) çeken güvenli tünel
app.get('/api/standings/:code', async (req, res) => {
    const token = req.headers['x-auth-token'];
    const compCode = req.params.code;
    
    if (!token) return res.status(400).json({ error: 'API Token gerekli kanka.' });

    try {
        const response = await axios.get(`https://api.football-data.org/v4/competitions/${compCode}/standings`, {
            headers: { 'X-Auth-Token': token }
        });
        res.json(response.data);
    } catch (error) {
        res.status(error.response?.status || 500).json({ 
            error: 'Lig tablosu çekilemedi.',
            details: error.message 
        });
    }
});

app.listen(PORT, () => {
    console.log(`\n🚀 PredictX Pro Veri Motoru Aktif!`);
    console.log(`🌍 URL: http://localhost:${PORT}`);
    console.log(`📌 HTML kodundaki backendBase değişkenini bu URL ile eşitle.\n`);
});
