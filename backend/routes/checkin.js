const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Feature A: distance calculation helper
function calculateDistance(lat1, lon1, lat2, lon2) {
    const toRad = (value) => (value * Math.PI) / 180;

    const R = 6371; // Earth radius in km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
            Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// Get assigned clients for employee
router.get('/clients', authenticateToken, async (req, res) => {
    try {
        const [clients] = await pool.execute(
            `SELECT c.* FROM clients c
             INNER JOIN employee_clients ec ON c.id = ec.client_id
             WHERE ec.employee_id = ?`,
            [req.user.id]
        );

        res.json({ success: true, data: clients });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch clients' });
    }
});

// Create new check-in
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { client_id, latitude, longitude, notes } = req.body;

        // FIX 1: validation
        if (!client_id || latitude == null || longitude == null) {
            return res.status(400).json({
                success: false,
                message: 'Client ID and location are required'
            });
        }

        // Check assignment
        const [assignments] = await pool.execute(
            'SELECT * FROM employee_clients WHERE employee_id = ? AND client_id = ?',
            [req.user.id, client_id]
        );

        if (assignments.length === 0) {
            return res.status(403).json({
                success: false,
                message: 'You are not assigned to this client'
            });
        }

        // Check active check-in
        const [activeCheckins] = await pool.execute(
            'SELECT * FROM checkins WHERE employee_id = ? AND status = "checked_in"',
            [req.user.id]
        );

        if (activeCheckins.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'You already have an active check-in. Please checkout first.'
            });
        }

        // 🔹 Feature A: get client location
        const [clients] = await pool.execute(
            'SELECT latitude, longitude FROM clients WHERE id = ?',
            [client_id]
        );

        if (clients.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Client not found'
            });
        }

        const clientLat = parseFloat(clients[0].latitude);
        const clientLng = parseFloat(clients[0].longitude);

        // 🔹 Feature A: calculate distance
        let distanceKm = calculateDistance(
            parseFloat(latitude),
            parseFloat(longitude),
            clientLat,
            clientLng
        );

        distanceKm = Number(distanceKm.toFixed(2));

        const [result] = await pool.execute(
            `INSERT INTO checkins 
             (employee_id, client_id, latitude, longitude, distance_from_client, notes, status)
             VALUES (?, ?, ?, ?, ?, ?, 'checked_in')`,
            [
                req.user.id,
                client_id,
                latitude,
                longitude,
                distanceKm,
                notes || null
            ]
        );

        res.status(201).json({
            success: true,
            data: {
                id: result.insertId,
                distance_from_client: distanceKm,
                message: 'Checked in successfully'
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Check-in failed' });
    }
});

// Checkout
router.put('/checkout', authenticateToken, async (req, res) => {
    try {
        const [activeCheckins] = await pool.execute(
            `SELECT * FROM checkins 
             WHERE employee_id = ? AND status = 'checked_in'
             ORDER BY checkin_time DESC LIMIT 1`,
            [req.user.id]
        );

        if (activeCheckins.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No active check-in found'
            });
        }

        await pool.execute(
            'UPDATE checkins SET checkout_time = NOW(), status = "checked_out" WHERE id = ?',
            [activeCheckins[0].id]
        );

        res.json({ success: true, message: 'Checked out successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Checkout failed' });
    }
});

// History
router.get('/history', authenticateToken, async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        let query = `
            SELECT ch.*, c.name as client_name, c.address as client_address
            FROM checkins ch
            INNER JOIN clients c ON ch.client_id = c.id
            WHERE ch.employee_id = ?
        `;
        const params = [req.user.id];

        if (start_date) {
            query += ' AND DATE(ch.checkin_time) >= ?';
            params.push(start_date);
        }
        if (end_date) {
            query += ' AND DATE(ch.checkin_time) <= ?';
            params.push(end_date);
        }

        query += ' ORDER BY ch.checkin_time DESC';

        const [checkins] = await pool.execute(query, params);

        res.json({ success: true, data: checkins });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch history'
        });
    }
});

// Active check-in
router.get('/active', authenticateToken, async (req, res) => {
    try {
        const [checkins] = await pool.execute(
            `SELECT ch.*, c.name as client_name
             FROM checkins ch
             INNER JOIN clients c ON ch.client_id = c.id
             WHERE ch.employee_id = ? AND ch.status = 'checked_in'
             ORDER BY ch.checkin_time DESC LIMIT 1`,
            [req.user.id]
        );

        res.json({
            success: true,
            data: checkins.length > 0 ? checkins[0] : null
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch active check-in'
        });
    }
});

module.exports = router;
