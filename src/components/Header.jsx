import * as React from 'react';
import { AppBar, Box, Toolbar, Typography, IconButton, Button, Tooltip } from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import { useNavigate } from 'react-router-dom';

const pages = [
  { label: 'Productos', path: '/' },
  { label: 'Otros', path: '/otros' },
];

function ResponsiveAppBar() {
  const navigate = useNavigate();

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
          Meve Beauty
        </Typography>

        <Box sx={{ display: 'flex', gap: 2 }}>
          {pages.map((page) => (
            <Button
              key={page.label}
              color="inherit"
              onClick={() => navigate(page.path)}
            >
              {page.label}
            </Button>
          ))}
          <Tooltip title="Configuraciones">
            <IconButton color="inherit" onClick={() => navigate('/configuraciones')}>
              <SettingsIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default ResponsiveAppBar;
