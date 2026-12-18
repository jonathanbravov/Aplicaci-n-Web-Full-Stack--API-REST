-- Creacion de la base de datos
CREATE DATABASE IF NOT EXISTS gestion_vehiculos;

USE gestion_vehiculos;

-- Creacion de la tabla
CREATE TABLE IF NOT EXISTS vehiculo (
    id_vehiculo INT AUTO_INCREMENT PRIMARY KEY,
    placa VARCHAR(10) NOT NULL UNIQUE,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(50) NOT NULL,
    anio INT NOT NULL,
    color VARCHAR(30) NOT NULL
);

-- Insercion de registros de prueba
INSERT INTO vehiculo
(placa, marca, modelo, anio, color)
VALUES
('PBA-1234', 'Toyota', 'Corolla', 2022, 'Blanco'),
('PBC-5678', 'Chevrolet', 'Sail', 2020, 'Negro'),
('GAA-9012', 'Kia', 'Sportage', 2023, 'Gris'),
('PDE-3456', 'Hyundai', 'Tucson', 2024, 'Rojo'),
('ABC-7890', 'Mazda', 'CX-5', 2021, 'Azul');

-- Consulta de los registros
SELECT * FROM vehiculo;