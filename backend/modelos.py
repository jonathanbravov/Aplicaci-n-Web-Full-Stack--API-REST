import json
from pathlib import Path
from datetime import date
from pydantic import BaseModel, Field, ConfigDict, model_validator

# El catalogo se lee desde la misma carpeta que este archivo.
ruta_catalogo = Path(__file__).with_name("catalogo.json")

with ruta_catalogo.open("r", encoding="utf-8") as archivo:
    catalogo = json.load(archivo)


class Vehiculo(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    placa: str = Field(pattern=r"^[A-Za-z]{3}-[0-9]{4}$")
    marca: str = Field(min_length=1, max_length=50)
    modelo: str = Field(min_length=1, max_length=50)
    anio: int = Field(strict=True, ge=1950, le=date.today().year + 1)
    color: str = Field(min_length=1, max_length=30)

    @model_validator(mode="after")
    def validar_vehiculo(self):
        self.placa = self.placa.upper()

        # Buscar la marca sin distinguir mayusculas y minusculas.
        for marca in catalogo["marcas"]:
            if marca.casefold() == self.marca.casefold():
                self.marca = marca
                break
        else:
            raise ValueError("Marca no incluida en el catalogo")

        # Solo se aceptan modelos de la marca seleccionada.
        for modelo in catalogo["marcas"][self.marca]:
            if modelo.casefold() == self.modelo.casefold():
                self.modelo = modelo
                break
        else:
            raise ValueError("El modelo no corresponde a la marca seleccionada")

        for color in catalogo["colores"]:
            if color.casefold() == self.color.casefold():
                self.color = color
                break
        else:
            raise ValueError("Color no incluido en el catalogo")

        return self
