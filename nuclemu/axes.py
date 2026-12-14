"""Physical coordinates for spectrum instruments."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Axis:
    """The quantity and native unit of a spectrum's physical coordinate."""

    quantity: str
    unit: str

    def __post_init__(self):
        if not isinstance(self.quantity, str) or not self.quantity.strip():
            raise ValueError("Axis quantity must be nonempty text.")
        if not isinstance(self.unit, str) or not self.unit.strip():
            raise ValueError("Axis unit must be nonempty text.")

    def document(self):
        return {"quantity": self.quantity, "unit": self.unit}

    @classmethod
    def from_document(cls, document):
        if not isinstance(document, dict) or set(document) != {"quantity", "unit"}:
            raise ValueError("Expected an axis with quantity and unit.")
        return cls(**document)
