from fastapi import FastAPI, HTTPException
from conexion import obtener_conexion
from modelos import Vehiculo, catalogo
from mysql.connector import IntegrityError
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"]
)

@app.get("/")
def inicio():
    return {"mensaje": "API REST de gestion de vehiculos"}


@app.get("/vehiculos")
def obtener_vehiculos():

    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM vehiculo")
        vehiculos = cursor.fetchall()

        return vehiculos
    finally:
        cursor.close()
        conexion.close()
        
@app.get("/vehiculos/{id_vehiculo}")
def obtener_vehiculo(id_vehiculo: int):

    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)

    try:
        consulta = "SELECT * FROM vehiculo WHERE id_vehiculo = %s"

        cursor.execute(consulta, (id_vehiculo,))

        vehiculo = cursor.fetchone()

        if vehiculo is None:
            raise HTTPException(
                status_code=404,
                detail="Vehiculo no encontrado"
            )

        return vehiculo

    finally:
        cursor.close()
        conexion.close()
        
@app.post("/vehiculos", status_code=201)
def registrar_vehiculo(vehiculo: Vehiculo):

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:
        consulta = """
            INSERT INTO vehiculo
            (placa, marca, modelo, anio, color)
            VALUES (%s, %s, %s, %s, %s)
        """

        valores = (
            vehiculo.placa.upper(),
            vehiculo.marca,
            vehiculo.modelo,
            vehiculo.anio,
            vehiculo.color
        )

        cursor.execute(consulta, valores)
        conexion.commit()

        return {
            "mensaje": "Vehiculo registrado correctamente",
            "id_vehiculo": cursor.lastrowid
        }

    except IntegrityError as error:

        conexion.rollback()

        if error.errno == 1062:
            raise HTTPException(
                status_code=409,
                detail="La placa ya se encuentra registrada"
            )

        raise HTTPException(
            status_code=400,
            detail="No se pudo registrar el vehiculo"
        )

    finally:
        cursor.close()
        conexion.close()
        
@app.put("/vehiculos/{id_vehiculo}")
def actualizar_vehiculo(id_vehiculo: int, vehiculo: Vehiculo):

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:
        # Verificar si existe el vehiculo
        cursor.execute(
            "SELECT id_vehiculo FROM vehiculo WHERE id_vehiculo = %s FOR UPDATE",
            (id_vehiculo,)
        )

        if cursor.fetchone() is None:
            raise HTTPException(
                status_code=404,
                detail="Vehiculo no encontrado"
            )

        # Actualizar los datos
        consulta = """
            UPDATE vehiculo
            SET placa = %s,
                marca = %s,
                modelo = %s,
                anio = %s,
                color = %s
            WHERE id_vehiculo = %s
        """

        valores = (
            vehiculo.placa.upper(),
            vehiculo.marca,
            vehiculo.modelo,
            vehiculo.anio,
            vehiculo.color,
            id_vehiculo
        )

        cursor.execute(consulta, valores)
        conexion.commit()

        return {
            "mensaje": "Vehiculo actualizado correctamente",
            "id_vehiculo": id_vehiculo
        }

    except IntegrityError as error:

        conexion.rollback()

        if error.errno == 1062:
            raise HTTPException(
                status_code=409,
                detail="La placa ya se encuentra registrada"
            )

        raise HTTPException(
            status_code=400,
            detail="No se pudo actualizar el vehiculo"
        )

    finally:
        cursor.close()
        conexion.close()
        
@app.delete("/vehiculos/{id_vehiculo}")
def eliminar_vehiculo(id_vehiculo: int):

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:
        consulta = "DELETE FROM vehiculo WHERE id_vehiculo = %s"

        cursor.execute(consulta, (id_vehiculo,))

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Vehiculo no encontrado"
            )

        conexion.commit()

        return {
            "mensaje": "Vehiculo eliminado correctamente",
            "id_vehiculo": id_vehiculo
        }

    finally:
        cursor.close()
        conexion.close()
        
@app.get("/catalogo")
def obtener_catalogo():

    return catalogo