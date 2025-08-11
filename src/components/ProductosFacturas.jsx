import React, { useEffect, useState } from 'react';
import { AccordionDetails, Typography, Checkbox, FormControlLabel } from '@mui/material';

const ProductosFacturas = ({ producto, index, productos, setProductosSeleccionados }) => {
    useEffect(() => {
        const nuevoEstadoProductos = [...productos];
        const relacionados = nuevoEstadoProductos[index].relacionados;

        let actualizo = false;
        relacionados.forEach((rel) => {
            if (rel.seleccionado === undefined) {
                rel.seleccionado = true;
                actualizo = true;
            }
        });

        if (actualizo) {
            setProductosSeleccionados(nuevoEstadoProductos);
        }
    }, []);

    const manejarCambio = (i) => {
        const nuevoEstadoProductos = [...productos];
        const relacionado = nuevoEstadoProductos[index].relacionados[i];

        relacionado.seleccionado = !relacionado.seleccionado;

        if (!relacionado.seleccionado) {
            nuevoEstadoProductos[index].valor_total -= relacionado.valor_final;
        } else {
            nuevoEstadoProductos[index].valor_total += relacionado.valor_final;
        }

        setProductosSeleccionados(nuevoEstadoProductos);
    };

    return (
        <AccordionDetails>
            {producto.relacionados && producto.relacionados.length > 0 ? (
                <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
                    {producto.relacionados.map((rel, i) => (
                        <li key={i}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={!!rel.seleccionado}
                                        onChange={() => manejarCambio(i)}
                                    />
                                }
                                label={`${rel.nombre} - $${rel.valor_final}`}
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                <Typography color="text.secondary">Sin productos relacionados</Typography>
            )}
        </AccordionDetails>
    );
};

export default ProductosFacturas;
