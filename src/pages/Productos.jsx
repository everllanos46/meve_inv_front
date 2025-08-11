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
    Modal,
    Grid,
    Accordion, AccordionSummary, AccordionDetails,
    FormControlLabel, TextField
} from '@mui/material';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Otros from './Otros';
import ProductosFacturas from '../components/ProductosFacturas'

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    pt: 2,
    px: 4,
    pb: 3,
};

const styleAc = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4,
};

const productosEjemplo = [
    { nombre: 'Labial', precio: 7000 },
    { nombre: 'Base', precio: 12000 },
    { nombre: 'Sombras', precio: 18000 },
];

const Productos = () => {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [paginaActual, setPaginaActual] = useState(0);
    const [seleccionHabilitada, setSeleccionHabilitada] = useState(false);
    const [relacionarHabilitada, setRelacionarHabilitada] = useState(false);
    const [facturarHabilitada, setFacturarHabilitada] = useState(false);
    const [filasSeleccionadas, setFilasSeleccionadas] = useState([]);
    const [productosSeleccionados, setProductosSeleccionados] = useState([]);
    const [otrosSeleccionados, setOtrosSeleccionados] = useState([]);
    const [filasSeleccionadasOtros, setFilasSeleccionadasOtros] = useState([]);
    const [porcentajeProductos, setPorcentajeProductos] = useState('');
    const [totalRelacioados, setTotalRelacionados] = useState(0);
    const [totalSeleccionadosFactura, setTotalSeleccionadosFactura] = useState(0);
    const [open, setOpen] = useState(false);
    const [openFacturar, setOpenFacturar] = useState(false);
    const [openNombre, setOpenNombre] = useState(false);
    const [nombreFacturador, setNombreFacturador] = useState('');

    const handleAbrirModalNombre = () => {
        setOpenNombre(true);
    };

    const handleConfirmarFacturador = () => {
        console.log("Facturador:", nombreFacturador);
        setOpenNombre(false);
        handleFacturar()
        handleGenerarFactura(nombreFacturador);
    };
    const handleOpen = () => {
        setTotalRelacionados(0)
        setOpen(true);
    };
    const handleClose = () => {
        setOpen(false);
    };

    const handleOpenFacturar = () => {
        setOpenFacturar(true);
    };
    const handleCloseFacturar = () => {
        setOpenFacturar(false);
    };

    const handleFacturar = async () => {
        try {
            const productosActualizados = productosSeleccionados.map(prod => ({
                id: prod.id, 
                cantidad: prod.cant_comprar
            }));

            const response = await axios.put(
                'http://localhost:3000/api/productos',
                productosActualizados 
            );

            console.log('✅ Respuesta del servidor:', response.data);
        } catch (error) {
            console.error('❌ Error al enviar productos:', error);
        }
    };


    const handleGenerarFactura = async () => {
        try {


            const response = await axios.post(
                'http://localhost:3000/api/factura',
                {
                    usuario: nombreFacturador,
                    productos: productosSeleccionados
                }
            );

            console.log('✅ Respuesta del servidor:', response.data);
        } catch (error) {
            console.error('❌ Error al enviar productos:', error);
        }
    };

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
        const fetchProductos = async () => {
            try {
                const res = await axios.get('http://localhost:3000/api/productos');
                setProductos(
                    res.data.map((producto) => ({
                        ...producto,
                        valor_total: 0,
                        relacionados: [],
                        cant_comprar: 1
                    }))
                );
            } catch (error) {
                console.error('Error al cargar los productos:', error);
            } finally {
                setCargando(false);
            }
        };

        fetchProductos();
        obtenerConfiguraciones();
    }, []);

    useEffect(() => {
        if (filasSeleccionadas.length > 0) {
            setRelacionarHabilitada(true)
        } else {
            setRelacionarHabilitada(false)
            setFacturarHabilitada(false)
        }
    }, [filasSeleccionadas])

    const obtenerConfiguraciones = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/configuraciones');
            const config = response.data;
            setPorcentajeProductos(config.porcentaje_productos);
        } catch (error) {
            console.error('❌ Error al obtener configuraciones:', error);
        }
    };

    const manejarSeleccion = (id) => {
        setFilasSeleccionadas((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    };

    const guardarRelacionados = async (producto_id, relacionados) => {
        try {
            const respuesta = await axios.post('http://localhost:3000/api/productoRelacionado/', {
                producto_id,
                relacionados,
            });

            console.log('Guardado correctamente:', respuesta.data);
            return respuesta.data;
        } catch (error) {
            console.error('Error al guardar productos relacionados:', error.response?.data || error.message);
            throw error;
        }
    };

    const calcularTotal = () => {
        const nuevosProductos = filasSeleccionadas.map((p) => {
            const producto = { ...productos[p - 1] };

            const relacionados = otrosSeleccionados;
            const totalRelacionados = relacionados.reduce((acc, r) => acc + Number(r.valor_final), 0);

            producto.relacionados = relacionados;
            producto.valor_total =
                Number(producto.precio_mayor) +
                (Number(producto.precio_mayor) * (porcentajeProductos / 100)) +
                totalRelacionados;

            return producto;
        });

        setProductosSeleccionados(nuevosProductos);
        setFacturarHabilitada(true);
    };

    const redondearPersonalizado = (valor) => {
        const miles = Math.floor(valor / 1000) * 1000;
        const resto = valor - miles;

        if (resto <= 250) {
            return miles;
        } else if (resto <= 750) {
            return miles + 500;
        } else {
            return miles + 1000;
        }
    };


    return (
        <Container>
            <Box my={4}>
                <Typography variant="h4" fontWeight={700} gutterBottom>
                    Lista de Productos
                </Typography>
                <Grid container spacing={3}>
                    <Grid size={3}>
                        <Button
                            component="label"
                            role={undefined}
                            variant="contained"
                            tabIndex={-1}
                            startIcon={<CloudUploadIcon />}
                        >
                            Subir Excel de los productos
                            <VisuallyHiddenInput
                                type="file"
                                onChange={(event) => console.log(event.target.files)}
                                multiple
                            />
                        </Button>
                    </Grid>
                    <Grid size={3}>
                        <Button
                            variant="outlined"
                            onClick={() => setSeleccionHabilitada(!seleccionHabilitada)}
                        >
                            {seleccionHabilitada ? 'Deshabilitar selección' : 'Habilitar selección'}
                        </Button>
                    </Grid>
                    <Grid size={3}>
                        <Button variant="outlined" disabled={!relacionarHabilitada} onClick={handleOpen}>Relacionar</Button>
                    </Grid>
                    <Grid size={3}>
                        <Button variant="outlined" disabled={!facturarHabilitada} onClick={handleOpenFacturar}>Facturar</Button>
                    </Grid>
                </Grid>


                {cargando ? (
                    <Box display="flex" justifyContent="center" mt={4}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <TableContainer component={Paper} sx={{ mt: 2 }}>
                        <Table>
                            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableRow>
                                    {seleccionHabilitada && <TableCell />}
                                    <TableCell><strong>ID</strong></TableCell>
                                    <TableCell><strong>Nombre</strong></TableCell>
                                    <TableCell><strong>Descripción</strong></TableCell>
                                    <TableCell><strong>Precio Mercado</strong></TableCell>
                                    <TableCell><strong>Precio Mayor</strong></TableCell>
                                    <TableCell><strong>Cantidad</strong></TableCell>
                                    <TableCell><strong>Porcentaje</strong></TableCell>
                                    <TableCell><strong>Valor Final</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {productosPaginados.map((producto) => (
                                    <TableRow key={producto.id}>
                                        {seleccionHabilitada && (
                                            <TableCell padding="checkbox">
                                                <input
                                                    type="checkbox"
                                                    checked={filasSeleccionadas.includes(producto.id)}
                                                    onChange={() => manejarSeleccion(producto.id)}
                                                />
                                            </TableCell>
                                        )}
                                        <TableCell>{producto.id}</TableCell>
                                        <TableCell>{producto.nombre}</TableCell>
                                        <TableCell>{producto.descripcion}</TableCell>
                                        <TableCell>${Number(producto.precio_mercado).toLocaleString()}</TableCell>
                                        <TableCell>${Number(producto.precio_mayor).toLocaleString()}</TableCell>
                                        <TableCell>{producto.cantidad}</TableCell>
                                        <TableCell>%{porcentajeProductos}</TableCell>
                                        <TableCell>
                                            {`$${Math.ceil(Number(producto.precio_mayor) + (producto.precio_mayor * (porcentajeProductos / 100)))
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
            <Modal
                open={open}
                onClose={handleClose}
                aria-labelledby="child-modal-title"
                aria-describedby="child-modal-description"
            >
                <Box sx={{ ...style, width: 800 }}>
                    <Otros modoProducto={true} setTotalRelacionados={setTotalRelacionados} setOtrosSeleccionados={setOtrosSeleccionados} totalRelacionados={totalRelacioados} filasSeleccionadasOtros={setFilasSeleccionadasOtros} />
                    <Grid container spacing={60}>
                        <Grid size={6}>
                            <Button onClick={handleClose}>Cerrar</Button>
                        </Grid>
                        <Grid size={6}>
                            <Button onClick={calcularTotal}>Relaccionar</Button>
                        </Grid>
                    </Grid>


                </Box>
            </Modal>
            <Modal
                open={openNombre}
                onClose={() => setOpenNombre(false)}
                aria-labelledby="modal-title"
            >
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 400,
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: 4,
                        borderRadius: 2
                    }}
                >
                    <Typography id="modal-title" variant="h6" gutterBottom>
                        ¿Quién está facturando?
                    </Typography>

                    <TextField
                        fullWidth
                        label="Nombre"
                        value={nombreFacturador}
                        onChange={(e) => setNombreFacturador(e.target.value)}
                    />

                    <Grid container spacing={2} sx={{ mt: 2 }}>
                        <Grid item>
                            <Button variant="outlined" onClick={() => setOpenNombre(false)}>
                                Cancelar
                            </Button>
                        </Grid>
                        <Grid item>
                            <Button
                                variant="contained"
                                onClick={() => {
                                    handleConfirmarFacturador()
                                }}
                            >
                                Aceptar
                            </Button>
                        </Grid>
                    </Grid>
                </Box>
            </Modal>

            <Modal
                open={openFacturar}
                onClose={handleOpenFacturar}
                aria-labelledby="child-modal-title"
                aria-describedby="child-modal-description"
            >
                <Box sx={{ ...style, width: 800 }}>
                    <Typography id="child-modal-title" variant="h5" gutterBottom>
                        Factura
                    </Typography>

                    {productosSeleccionados.map((producto, index) => (
                        <Accordion key={index}>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                                    <strong>{producto.nombre}</strong>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <TextField
                                            type="number"
                                            variant="outlined"
                                            size="small"
                                            value={producto.cantidadSeleccionada ?? producto.cant_comprar}
                                            onChange={(e) => {
                                                let nuevaCantidad = parseInt(e.target.value, 10) || 1;

                                                
                                                if (nuevaCantidad < 1) nuevaCantidad = 1;
                                                if (nuevaCantidad > producto.cantidad) nuevaCantidad = producto.cantidad;
                                                producto.cant_comprar = nuevaCantidad

                                                const productosActualizados = [...productosSeleccionados];
                                                productosActualizados[index] = {
                                                    ...producto,
                                                };
                                                setProductosSeleccionados(productosActualizados);
                                            }}
                                            inputProps={{
                                                min: 1,
                                                max: producto.cantidad
                                            }}
                                            sx={{ width: 70 }}
                                        />
                                        <strong>
                                            ${redondearPersonalizado(producto.valor_total).toLocaleString('es-CO')}
                                        </strong>
                                    </div>
                                </div>
                            </AccordionSummary>
                            <AccordionDetails>
                                <ProductosFacturas producto={producto} productos={productosSeleccionados} index={index} setProductosSeleccionados={setProductosSeleccionados} />
                            </AccordionDetails>
                        </Accordion>
                    ))}

                    <Grid container spacing={2} justifyContent="flex-end" sx={{ mt: 2 }}>
                        <Grid item>
                            <Button onClick={handleCloseFacturar} variant="outlined">Cerrar</Button>
                        </Grid>
                        <Grid item>
                            <Button onClick={handleAbrirModalNombre} variant="contained">Generar Factura</Button>
                        </Grid>
                    </Grid>
                </Box>
            </Modal>
        </Container>
    );
};

export default Productos;
