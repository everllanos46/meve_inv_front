import React, { useState, useEffect } from 'react';
import { Box, TextField, Button, Typography, Snackbar, Alert } from '@mui/material';
import axios from 'axios';

const Configuraciones = () => {
  const [porcentajeProductos, setPorcentajeProductos] = useState('');
  const [porcentajeOtros, setPorcentajeOtros] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [open, setOpen] = useState(false);

  const obtenerConfiguraciones = async () => {
    try {
      const response = await axios.get('http://localhost:3000/api/configuraciones');
      const config = response.data;
      setPorcentajeProductos(config.porcentaje_productos);
      setPorcentajeOtros(config.porcentaje_otros);
    } catch (error) {
      console.error('❌ Error al obtener configuraciones:', error);
    }
  };

  const handleGuardar = async () => {
    try {
      await axios.post('http://localhost:3000/api/configuraciones', {
        porcentaje_productos: Number(porcentajeProductos),
        porcentaje_otros: Number(porcentajeOtros),
      });

      setMensaje('✅ Configuración guardada correctamente');
      setOpen(true);
    } catch (error) {
      console.error('❌ Error al guardar configuración:', error);
      setMensaje('❌ Error al guardar configuración');
      setOpen(true);
    }
  };

  useEffect(() => {
    obtenerConfiguraciones();
  }, []);

  return (
    <Box sx={{ maxWidth: 400, mx: 'auto', mt: 5 }}>
      <Typography variant="h5" gutterBottom>
        Configuraciones
      </Typography>

      <TextField
        label="Porcentaje Productos"
        type="number"
        value={porcentajeProductos}
        onChange={(e) => setPorcentajeProductos(e.target.value)}
        fullWidth
        margin="normal"
        inputProps={{ min: 0, max: 100 }}
      />

      <TextField
        label="Porcentaje Otros"
        type="number"
        value={porcentajeOtros}
        onChange={(e) => setPorcentajeOtros(e.target.value)}
        fullWidth
        margin="normal"
        inputProps={{ min: 0, max: 100 }}
      />

      <Box mt={3}>
        <Button
          variant="contained"
          color="primary"
          onClick={handleGuardar}
          fullWidth
        >
          Guardar
        </Button>
      </Box>

      <Snackbar
        open={open}
        autoHideDuration={3000}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setOpen(false)} sx={{ width: '100%' }}>
          {mensaje}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Configuraciones;
