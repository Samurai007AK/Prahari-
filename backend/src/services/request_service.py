from typing import Dict, Any, Optional
import sys
from ..utils.exceptions import ValidationError
from ..utils.logger import logger

MAX_INPUT_SIZE_BYTES = 10 * 1024 * 1024  # 10MB

class RequestValidationService:
    
    @staticmethod
    def calculate_size(input_data: Dict[str, Any]) -> int:
        return sys.getsizeof(str(input_data))
    
    @staticmethod
    def validate_input_size(input_data: Dict[str, Any]) -> bool:
        size_bytes = RequestValidationService.calculate_size(input_data)
        if size_bytes > MAX_INPUT_SIZE_BYTES:
            size_mb = size_bytes / (1024 * 1024)
            raise ValidationError(
                f"Input data size ({size_mb:.2f}MB) exceeds maximum allowed size (10MB)"
            )
        return True
    
    @staticmethod
    def validate_input_data(input_data: Dict[str, Any]) -> bool:
        if not input_data:
            raise ValidationError("Input data cannot be empty")
        
        RequestValidationService.validate_input_size(input_data)
        
        if "text" in input_data:
            text = input_data["text"]
            if not isinstance(text, str):
                raise ValidationError("Text field must be a string")
            if len(text) > 10000:
                raise ValidationError("Text field must be less than 10,000 characters")
            if not text.strip():
                raise ValidationError("Text field cannot be empty")
        
        return True
    
    @staticmethod
    def validate_processing_type(processing_type: str) -> bool:
        valid_types = ["analysis", "prediction", "classification"]
        if processing_type not in valid_types:
            raise ValidationError(f"Invalid processing type. Must be one of: {valid_types}")
        return True
    
    @staticmethod
    def validate_request(request_data: Dict[str, Any]) -> Dict[str, Any]:
        RequestValidationService.validate_input_data(request_data.get("input_data", {}))
        RequestValidationService.validate_processing_type(
            request_data.get("processing_type", "analysis")
        )
        
        logger.info("Request validation passed")
        return request_data

request_validation_service = RequestValidationService()