from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import json
import asyncio
import redis
import os
import sys

# Add parent directory to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

app = FastAPI(
    title="Forza Color Repo API",
    description="Advanced color analysis and matching API for automotive colors",
    version="1.0.0"
)

# CORS middleware - origins from env var (comma-separated) or sensible defaults
cors_origins = os.environ.get('CORS_ORIGINS', 'http://localhost:3000,https://forza-color-repo.vercel.app,https://forza-colors.netlify.app').split(',')
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Lazy-loaded color services (only loaded when color endpoints are called)
color_analyzer = None
color_matcher = None
image_processor = None
color_database = []

def _get_color_analyzer():
    global color_analyzer
    if color_analyzer is None:
        from color_analysis.analyzer import AdvancedColorAnalyzer
        color_analyzer = AdvancedColorAnalyzer()
    return color_analyzer

def _get_color_matcher():
    global color_matcher
    if color_matcher is None:
        from ml_services.color_matcher import AdvancedColorMatcher
        color_matcher = AdvancedColorMatcher()
    return color_matcher

def _get_image_processor():
    global image_processor
    if image_processor is None:
        from ml_services.image_processor import AdvancedImageProcessor
        image_processor = AdvancedImageProcessor()
    return image_processor

# Redis for caching (optional)
try:
    redis_client = redis.Redis(host='localhost', port=6379, db=0, decode_responses=True, socket_timeout=1, socket_connect_timeout=1)
    redis_available = redis_client.ping()
except:
    redis_client = None
    redis_available = False

# ─── Live Telemetry Receiver ──────────────────────────────────────────────────
import os as _os
import socket as _socket
import threading as _threading
from telemetry.parser import parse_packet, PACKET_SIZE
from telemetry.derive import derive_frame
from laps.recorder import LapRecorder
from datetime import datetime

TELEMETRY_UDP_PORT = int(_os.environ.get('FORZA_UDP_PORT', '5300'))
_telemetry_state = {
    'connected': False,
    'frame': None,
    'recording': False,
    'session_name': None,
    'laps_saved': 0,
    'last_update': None,
}
_telemetry_lock = _threading.Lock()
_telemetry_recorder = None

def _udp_receiver_thread():
    global _telemetry_recorder
    sock = _socket.socket(_socket.AF_INET, _socket.SOCK_DGRAM)
    sock.setsockopt(_socket.SOL_SOCKET, _socket.SO_REUSEADDR, 1)
    try:
        sock.bind(('0.0.0.0', TELEMETRY_UDP_PORT))
    except OSError as e:
        print(f"[Telemetry] Could not bind UDP port {TELEMETRY_UDP_PORT}: {e}")
        return
    
    print(f"[Telemetry] UDP receiver listening on port {TELEMETRY_UDP_PORT}")
    
    while True:
        try:
            data, _ = sock.recvfrom(PACKET_SIZE * 2)
            frame = parse_packet(data)
            if frame is None:
                continue
            
            derived = derive_frame(frame)
            now = datetime.utcnow().isoformat() + 'Z'
            
            with _telemetry_lock:
                _telemetry_state['connected'] = True
                _telemetry_state['frame'] = {**derived.to_dict(), 'timestamp': now}
                _telemetry_state['last_update'] = now
                
                if _telemetry_recorder is not None:
                    if _telemetry_recorder.feed(frame):
                        _telemetry_state['laps_saved'] += 1
        except Exception as e:
            print(f"[Telemetry] Receiver error: {e}")

_telemetry_thread = _threading.Thread(target=_udp_receiver_thread, daemon=True)
_telemetry_thread.start()

# Pydantic models
class ColorData(BaseModel):
    make: str
    model: str
    year: Optional[int]
    colorName: str
    colorType: str
    color1: Dict[str, float]
    color2: Dict[str, float]

class ExtractedColor(BaseModel):
    r: int
    g: int
    b: int
    h: float
    s: float
    l: float
    count: int

class ImageColorRequest(BaseModel):
    imageData: str
    colors: List[ColorData]

class ColorAnalysisRequest(BaseModel):
    colors: List[ColorData]
    analysisType: Optional[str] = "full"

class ColorMatchRequest(BaseModel):
    extractedColors: List[Dict]
    colors: List[ColorData]
    maxMatches: Optional[int] = 20

class RecommendationRequest(BaseModel):
    userPreferences: List[ColorData]
    colors: List[ColorData]

# Global color data storage
color_database = []

@app.on_event("startup")
async def startup_event():
    """Initialize services on startup"""
    print("Starting Forza Color Repo API...")
    
    # Load color data from Next.js service
    try:
        # In production, load from your colorData.ts file
        print("Color database ready for loading...")
    except Exception as e:
        print(f"Warning: Could not load color database: {e}")

@app.get("/")
async def root():
    return {
        "message": "Forza Color Repo API",
        "version": "1.0.0",
        "services": ["color_analysis", "color_matching", "image_processing"],
        "redis_available": redis_available
    }

@app.post("/api/load-colors")
async def load_colors(colors: List[ColorData]):
    """Load color database for analysis and matching"""
    global color_database
    
    try:
        color_database = [color.dict() for color in colors]
        
        # Initialize color matcher with loaded data
        _get_color_matcher().load_colors(color_database)
        
        return {
            "success": True,
            "message": f"Loaded {len(color_database)} colors",
            "total_colors": len(color_database)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load colors: {str(e)}")

@app.post("/api/analyze-colors")
async def analyze_colors(request: ColorAnalysisRequest):
    """Perform advanced color analysis"""
    cache_key = f"analysis:{hash(str(request.colors))}"
    
    # Check cache first
    if redis_available:
        try:
            cached_result = redis_client.get(cache_key)
            if cached_result:
                return json.loads(cached_result)
        except:
            pass
    
    try:
        colors_data = [color.dict() for color in request.colors]
        analysis = _get_color_analyzer().analyze_color_distribution(colors_data)
        
        # Add trend analysis if requested
        if request.analysisType == "trends":
            trends = _get_color_analyzer().find_color_trends(colors_data)
            analysis["trends"] = trends
        
        result = {
            "success": True,
            "analysis": analysis,
            "timestamp": asyncio.get_event_loop().time()
        }
        
        # Cache result
        if redis_available:
            try:
                redis_client.setex(cache_key, 3600, json.dumps(result))  # Cache for 1 hour
            except:
                pass
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.post("/api/match-colors")
async def match_colors(request: ColorMatchRequest):
    """Find matching automotive colors using ML"""
    try:
        # Use global color database if not provided
        colors_data = [color.dict() for color in request.colors] if request.colors else color_database
        
        if not colors_data:
            raise HTTPException(status_code=400, detail="No color database available")
        
        # Ensure color matcher is loaded
        if not _get_color_matcher().matcher:
            _get_color_matcher().load_colors(colors_data)
        matches = _get_color_matcher().find_matches(
            request.extractedColors, 
            max_matches=request.maxMatches
        )
        
        return {
            "success": True,
            "matches": matches,
            "total_matches": len(matches),
            "extracted_colors_count": len(request.extractedColors)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Color matching failed: {str(e)}")

@app.post("/api/process-image")
async def process_image(request: ImageColorRequest):
    """Process image and extract colors with automotive matching"""
    try:
        # Extract colors from image
        extracted_colors = _get_image_processor().process_image_data(request.imageData)
        
        if not extracted_colors:
            return {
                "success": False,
                "error": "No colors could be extracted from the image"
            }
        
        # Find matching automotive colors
        colors_data = [color.dict() for color in request.colors]
        
        if not color_matcher.matcher:
            color_matcher.load_colors(colors_data)
        
        matches = color_matcher.find_matches(extracted_colors, max_matches=20)
        
        return {
            "success": True,
            "extracted_colors": extracted_colors,
            "matches": matches,
            "extraction_stats": {
                "total_extracted": len(extracted_colors),
                "total_matches": len(matches),
                "processing_method": "advanced_ml"
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image processing failed: {str(e)}")

@app.post("/api/recommendations")
async def get_recommendations(request: RecommendationRequest):
    """Get ML-powered color recommendations"""
    try:
        colors_data = [color.dict() for color in request.colors]
        user_prefs = [pref.dict() for pref in request.userPreferences]
        
        if not color_matcher.matcher:
            color_matcher.load_colors(colors_data)
        
        recommendations = _get_color_matcher().get_color_recommendations(user_prefs)
        
        return {
            "success": True,
            "recommendations": recommendations,
            "total_recommendations": len(recommendations),
            "based_on_preferences": len(user_prefs)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recommendations failed: {str(e)}")

@app.get("/api/color-trends/{timeframe}")
async def get_color_trends(timeframe: str = "year"):
    """Get color trends analysis"""
    if not color_database:
        raise HTTPException(status_code=400, detail="No color database loaded")
    
    cache_key = f"trends:{timeframe}"
    
    # Check cache
    if redis_available:
        try:
            cached_result = redis_client.get(cache_key)
            if cached_result:
                return json.loads(cached_result)
        except:
            pass
    
    try:
        trends = _get_color_analyzer().find_color_trends(color_database, timeframe)
        
        result = {
            "success": True,
            "trends": trends,
            "timeframe": timeframe,
            "total_colors_analyzed": len(color_database)
        }
        
        # Cache result
        if redis_available:
            try:
                redis_client.setex(cache_key, 7200, json.dumps(result))  # Cache for 2 hours
            except:
                pass
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Trends analysis failed: {str(e)}")


@app.get("/api/color-trends/predict")
async def predict_color_trends():
    """Return a simple forecast of which colors are likely to trend next year"""
    if not color_database:
        raise HTTPException(status_code=400, detail="No color database loaded")
    
    cache_key = "trends:predict"
    if redis_available:
        try:
            cached_result = redis_client.get(cache_key)
            if cached_result:
                return json.loads(cached_result)
        except:
            pass
    
    try:
        forecast = _get_color_analyzer().predict_next_year_trends(color_database)
        result = {
            "success": True,
            "forecast": forecast,
            "total_colors_analyzed": len(color_database)
        }
        if redis_available:
            try:
                redis_client.setex(cache_key, 7200, json.dumps(result))
            except:
                pass
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.get("/api/stats")
async def get_api_stats():
    """Get API statistics and health"""
    return {
        "api_version": "1.0.0",
        "services_status": {
            "color_analyzer": "active",
            "color_matcher": "active" if _get_color_matcher().matcher else "not_loaded",
            "image_processor": "active",
            "redis_cache": "active" if redis_available else "disabled"
        },
        "database_stats": {
            "colors_loaded": len(color_database),
            "matcher_trained": _get_color_matcher().matcher is not None
        }
    }

@app.post("/api/batch-analyze")
async def batch_analyze_colors(colors_batch: List[List[ColorData]]):
    """Batch analyze multiple color sets"""
    try:
        results = []
        
        for i, color_set in enumerate(colors_batch):
            colors_data = [color.dict() for color in color_set]
            analysis = _get_color_analyzer().analyze_color_distribution(colors_data)
            
            results.append({
                "batch_id": i,
                "analysis": analysis,
                "color_count": len(colors_data)
            })
        
        return {
            "success": True,
            "batch_results": results,
            "total_batches": len(colors_batch)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch analysis failed: {str(e)}")

# ─── Telemetry & Tuning Endpoints ─────────────────────────────────────────────

from pathlib import Path
from tuner.summary import summarize_session, GOALS
from tuner.analyzer import compute_recommendations
from tuner.build import compute_build_signals
from tuner.coach import compute_coaching_stats
from laps.comparator import compute_comparison

SESSIONS_DIR = Path(__file__).parent.parent / "sessions"


@app.get("/api/telemetry/sessions")
async def list_telemetry_sessions():
    """List recorded telemetry sessions."""
    if not SESSIONS_DIR.is_dir():
        return {"sessions": []}
    sessions = []
    for d in sorted(SESSIONS_DIR.iterdir()):
        if d.is_dir() and any(d.glob("lap_*.json")):
            sessions.append({
                "name": d.name,
                "laps": len(list(d.glob("lap_*.json"))),
                "path": str(d),
            })
    return {"sessions": sessions}


@app.get("/api/telemetry/snapshot")
async def get_telemetry_snapshot():
    """Get the latest live telemetry frame."""
    with _telemetry_lock:
        return {
            "connected": _telemetry_state['connected'],
            "frame": _telemetry_state['frame'],
            "recording": _telemetry_state['recording'],
            "session_name": _telemetry_state['session_name'],
            "laps_saved": _telemetry_state['laps_saved'],
            "last_update": _telemetry_state['last_update'],
        }


@app.post("/api/telemetry/record/start")
async def start_recording(request: dict):
    """Start recording a telemetry session."""
    session_name = request.get('session', '').strip()
    if not session_name:
        raise HTTPException(status_code=400, detail="Session name required")
    
    safe_name = _safe_session_name(session_name)
    session_path = SESSIONS_DIR / safe_name
    session_path.mkdir(parents=True, exist_ok=True)
    
    with _telemetry_lock:
        global _telemetry_recorder
        if _telemetry_recorder is not None:
            _telemetry_recorder.flush()
        _telemetry_recorder = LapRecorder(session_path)
        _telemetry_state['recording'] = True
        _telemetry_state['session_name'] = safe_name
        _telemetry_state['laps_saved'] = 0
    
    return {"success": True, "session": safe_name}


@app.post("/api/telemetry/record/stop")
async def stop_recording():
    """Stop recording."""
    with _telemetry_lock:
        global _telemetry_recorder
        if _telemetry_recorder is not None:
            _telemetry_recorder.flush()
            _telemetry_recorder = None
        _telemetry_state['recording'] = False
        _telemetry_state['session_name'] = None
    return {"success": True}


@app.post("/api/tune/validate")
async def validate_tune(request: dict):
    """Validate a tune against physics constraints and empirical model.
    
    Takes a tune dict and car weight/drivetrain info, returns:
    - ride_frequency_hz for front/rear
    - roll_stiffness analysis
    - any physics violations
    """
    try:
        from tuner.response import tune_math, ride_frequency_hz, TUNE_FIELDS
        
        tune = request.get('tune', {})
        weight_lb = request.get('weight_lb', 3000)
        front_pct = request.get('front_weight_pct', 0.5)
        car_name = request.get('car', 'unknown')
        
        # Extract only the tune fields we care about
        clean_tune = {k: tune.get(k) for k in TUNE_FIELDS if tune.get(k) is not None}
        
        # Physics validation
        result = {
            'car': car_name,
            'tune_math': tune_math(clean_tune, total_weight_lb=weight_lb, front_weight_pct=front_pct),
            'validated_fields': list(clean_tune.keys()),
            'physics_violations': [],
            'recommendations': []
        }
        
        # Check for physics violations
        ride_freq = result['tune_math'].get('ride_freq_hz', {})
        if ride_freq.get('front') and ride_freq['front'] < 1.5:
            result['physics_violations'].append('Front ride frequency too low (< 1.5 Hz) — car will be too soft')
        if ride_freq.get('rear') and ride_freq['rear'] < 1.5:
            result['physics_violations'].append('Rear ride frequency too low (< 1.5 Hz) — car will be too soft')
        if ride_freq.get('front') and ride_freq['front'] > 4.5:
            result['physics_violations'].append('Front ride frequency too high (> 4.5 Hz) — car will be too stiff')
        if ride_freq.get('rear') and ride_freq['rear'] > 4.5:
            result['physics_violations'].append('Rear ride frequency too high (> 4.5 Hz) — car will be too stiff')
        
        # Check roll stiffness vs weight
        roll = result['tune_math'].get('roll_stiffness_pct_front', {})
        if roll.get('springs_minus_weight_pct_front') is not None:
            diff = roll['springs_minus_weight_pct_front']
            if abs(diff) > 0.15:
                result['recommendations'].append(
                    f"Roll bias differs {diff:+.1%} from weight split — consider adjusting ARB or springs"
                )
        
        # Check if we have empirical data for this car
        try:
            from tuner.response import sensitivities
            sens = sensitivities(car_name)
            if sens:
                result['empirical_data_available'] = True
                result['sensitivities'] = sens
            else:
                result['empirical_data_available'] = False
                result['recommendations'].append(
                    "No lap data yet — drive a few laps to enable empirical predictions"
                )
        except Exception:
            result['empirical_data_available'] = False
        
        result['success'] = True
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Tune validation failed: {str(e)}")


def _safe_session_name(raw: str) -> str:
    import re
    cleaned = re.sub(r"[^A-Za-z0-9_-]+", "_", raw.strip()).strip("_")
    return cleaned or datetime.now().strftime("session_%Y%m%d_%H%M%S")


@app.get("/api/telemetry/sessions/{session_name}/summary")
async def get_session_summary(session_name: str, goal: str = "balanced"):
    """Summarize a telemetry session for tune analysis."""
    if goal not in GOALS:
        raise HTTPException(status_code=400, detail=f"Unknown goal '{goal}'. Choose: {', '.join(GOALS)}")
    session_path = SESSIONS_DIR / session_name
    if not session_path.is_dir():
        raise HTTPException(status_code=404, detail=f"Session '{session_name}' not found")
    result = summarize_session(session_path, goal=goal)
    return {"success": True, "data": result}


@app.get("/api/telemetry/sessions/{session_name}/build")
async def get_build_recommendations(session_name: str):
    """Get build/upgrade recommendations for a session."""
    session_path = SESSIONS_DIR / session_name
    if not session_path.is_dir():
        raise HTTPException(status_code=404, detail=f"Session '{session_name}' not found")
    result = compute_build_signals(session_path)
    return {"success": True, "data": result}


@app.get("/api/telemetry/sessions/{session_name}/coach")
async def get_driver_coaching(session_name: str):
    """Get driver coaching feedback for a session."""
    session_path = SESSIONS_DIR / session_name
    if not session_path.is_dir():
        raise HTTPException(status_code=404, detail=f"Session '{session_name}' not found")
    result = compute_coaching_stats(session_path)
    return {"success": True, "data": result}


@app.get("/api/telemetry/sessions/{session_name}/compare")
async def compare_session_laps(session_name: str, lap_a: str, lap_b: str):
    """Compare two laps within a session."""
    session_path = SESSIONS_DIR / session_name
    lap1 = session_path / lap_a
    lap2 = session_path / lap_b
    for lap in (lap1, lap2):
        if not lap.is_file():
            raise HTTPException(status_code=404, detail=f"Lap file '{lap.name}' not found")
    result = compute_comparison(lap1, lap2)
    return {"success": True, "data": result}


@app.get("/api/telemetry/health")
async def telemetry_health():
    """Health check for telemetry service."""
    return {
        "status": "ok",
        "sessions_dir": str(SESSIONS_DIR),
        "sessions_available": len(list(SESSIONS_DIR.glob("*/lap_*.json"))) if SESSIONS_DIR.is_dir() else 0,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app", 
        host="0.0.0.0", 
        port=8000, 
        reload=True,
        log_level="info"
    )
