from pydantic import BaseModel
from typing import Optional

class RespuestasAgentes(BaseModel):
    melchor: Optional[str] = None
    gaspar: Optional[str] = None
    baltasar: Optional[str] = None