import React, { useEffect, useState } from 'react';
import {
    Container,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress,
    Box,
    TablePagination,
    Button,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

const Otros = ({ modoProducto = false, setTotalRelacionados, totalRelacionados, filasSeleccionadasOtros, setOtrosSeleccionados }) => {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [paginaActual, setPaginaActual] = useState(0);
    const [porcentajeOtros, setPorcentajeOtros] = useState('');
    const [filasSeleccionadas, setFilasSeleccionadas] = useState([]);
    const filasPorPagina = 10;
    const productosPaginados = productos.slice(
        paginaActual * filasPorPagina,
        paginaActual * filasPorPagina + filasPorPagina
    );

    const VisuallyHiddenInput = styled('input')({
        clip: 'rect(0 0 0 0)',
        clipPath: 'inset(50%)',
        height: 1,
        overflow: 'hidden',
        position: 'absolute',
        bottom: 0,
        left: 0,
        whiteSpace: 'nowrap',
        width: 1,
    });

    useEffect(() => {
        obtenerOtros();
        obtenerConfiguraciones();
    }, []);

    const obtenerOtros = async () => {
        try {
            const res = await axios.get('http://localhost:3000/api/otros');
            setProductos(res.data);
        } catch (error) {
            console.error('Error al cargar los productos:', error);
        } finally {
            setCargando(false);
        }
    };

    const obtenerConfiguraciones = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/configuraciones');
            const config = response.data;
            setPorcentajeOtros(config.porcentaje_otros);
        } catch (error) {
            console.error('❌ Error al obtener configuraciones:', error);
        }
    };

    const manejarSeleccion = (producto) => {
        const yaSeleccionado = filasSeleccionadas.includes(producto.id);
        const valorFinal = Math.ceil(producto.precio_mayor * (1 + porcentajeOtros / 100));

        setFilasSeleccionadas((prev) =>
            yaSeleccionado
                ? prev.filter((item) => item !== producto.id)
                : [...prev, producto.id]
        );

        filasSeleccionadasOtros(
            (prev) =>
                yaSeleccionado
                    ? prev.filter((item) => item !== producto.id)
                    : [...prev, producto.id]

        )

        setTotalRelacionados((prev) =>
            yaSeleccionado ? prev - valorFinal : prev + valorFinal
        );

    };


    useEffect(() => {

        if (typeof setOtrosSeleccionados === 'function') {
            const nuevosOtros = filasSeleccionadas.map((o) => {
                const producto = productos[o - 1];
                if (!producto) return null;

                const precio = Number(producto.precio_mayor);
                const porcentaje = Number(porcentajeOtros);

                if (isNaN(precio) || isNaN(porcentaje)) return null;

                const valor_final = Math.ceil(precio + (precio * (porcentaje / 100)));
                return { ...producto, valor_final };
            }).filter(Boolean);

            setOtrosSeleccionados(nuevosOtros);
        }
    }, [filasSeleccionadas]);

    return (
        <Container>
            <Box my={4}>
                <Typography variant="h4" fontWeight={700} gutterBottom>
                    Lista de Otros
                </Typography>
                {!modoProducto && (
                    <Button
                        component="label"
                        role={undefined}
                        variant="contained"
                        tabIndex={-1}
                        startIcon={<CloudUploadIcon />}
                    >
                        Subir Excel de los Otros añadidos
                        <VisuallyHiddenInput
                            type="file"
                            onChange={(event) => console.log(event.target.files)}
                            multiple
                        />
                    </Button>
                )}

                {cargando ? (
                    <Box display="flex" justifyContent="center" mt={4}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <TableContainer component={Paper} sx={{ mt: 2 }}>
                        <Table>
                            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableRow>
                                    {modoProducto && <TableCell />}
                                    <TableCell><strong>ID</strong></TableCell>
                                    <TableCell><strong>Nombre</strong></TableCell>
                                    <TableCell><strong>Cantidad</strong></TableCell>
                                    <TableCell><strong>Precio Mayor</strong></TableCell>
                                    <TableCell><strong>Porcentaje Ganancia</strong></TableCell>
                                    <TableCell><strong>Valor Final</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {productosPaginados.map((producto) => (
                                    <TableRow key={producto.id}>
                                        {modoProducto && (
                                            <TableCell padding="checkbox">
                                                <input
                                                    type="checkbox"
                                                    checked={filasSeleccionadas.includes(producto.id)}
                                                    onChange={() => manejarSeleccion(producto)}
                                                />
                                            </TableCell>
                                        )}
                                        <TableCell>{producto.id}</TableCell>
                                        <TableCell>{producto.nombre}</TableCell>
                                        <TableCell>{producto.cantidad}</TableCell>
                                        <TableCell>${Number(producto.precio_mayor).toLocaleString()}</TableCell>
                                        <TableCell>%{porcentajeOtros}</TableCell>
                                        <TableCell>
                                            {`$${Math.ceil(Number(producto.precio_mayor) + (producto.precio_mayor * (porcentajeOtros / 100)))
                                                .toLocaleString('es-CO')}`}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <TablePagination
                            component="div"
                            count={productos.length}
                            page={paginaActual}
                            onPageChange={(e, nuevaPagina) => setPaginaActual(nuevaPagina)}
                            rowsPerPage={filasPorPagina}
                            rowsPerPageOptions={[]}
                        />
                    </TableContainer>
                )}
            </Box>
        </Container>
    );
};

export default Otros;
