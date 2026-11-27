from typing import ClassVar

from pydantic import model_validator
from sqlmodel import SQLModel


class ActualizacionParcial(SQLModel):
    """Un campo obligatorio puede omitirse en PUT, pero no recibir null."""
    campos_anulables: ClassVar[frozenset[str]] = frozenset()

    @model_validator(mode="after")
    def validar_campos_enviados(self):
        for campo in self.model_fields_set - self.campos_anulables:
            if getattr(self, campo) is None:
                raise ValueError(f"{campo} no admite null")
        return self
