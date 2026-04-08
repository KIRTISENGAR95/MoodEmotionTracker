import * as faceapi from 'face-api.js';
import { useEffect, useRef, useState } from 'react';

const MODEL_URL = '/models';

const emotionToMood = {
  happy: 'Happy',
  sad: 'Sad',
  angry: 'Angry',
  surprised: 'Excited',
  neutral: 'Neutral',
};

const FaceEmotionDetector = ({ onClose, onSelectMood, onUseDetected }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);
  const [detected, setDetected] = useState({ emotion: '', mood: '', score: 0 });

  useEffect(() => {
    let stream;
    let intervalId;

    const loadModels = async () => {
      try {
        setLoading(true);
        console.log('Loading face-api models from:', MODEL_URL);
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        console.log('Models loaded successfully');
      } catch (e) {
        console.error('Error loading models:', e);
        setError('Failed to load ML models from /public/models. Ensure files are present.');
        setLoading(false);
        return;
      }
    };

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // Wait for video to be ready
          await new Promise((resolve) => {
            videoRef.current.onloadedmetadata = () => resolve();
          });
          await videoRef.current.play();
        }
        setRunning(true);
      } catch (e) {
        console.error('Camera error:', e);
        setError('Camera access denied or unavailable. Please check permissions.');
      }
    };

    const detectLoop = async () => {
      if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return;

      const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 });
      
      try {
        const detection = await faceapi
          .detectSingleFace(videoRef.current, options)
          .withFaceExpressions();

        const canvas = canvasRef.current;
        const video = videoRef.current;
        if (!canvas || !video) return;

        const dims = { width: video.videoWidth, height: video.videoHeight };
        if (canvas.width !== dims.width || canvas.height !== dims.height) {
          canvas.width = dims.width;
          canvas.height = dims.height;
        }
        
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!detection) {
          setDetected({ emotion: '', mood: '', score: 0 });
          return;
        }

        const resized = faceapi.resizeResults(detection, dims);
        
        // Draw bounding box
        const box = resized.detection.box;
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 3;
        ctx.strokeRect(box.x, box.y, box.width, box.height);

        // Get top emotion
        const expressions = detection.expressions;
        const sorted = Object.entries(expressions).sort((a, b) => b[1] - a[1]);
        const [topEmotion, score] = sorted[0];
        const mappedMood = emotionToMood[topEmotion] || 'Neutral';

        // Draw emotion text on canvas
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(`${topEmotion} (${(score * 100).toFixed(0)}%)`, box.x, box.y > 30 ? box.y - 10 : box.y + 30);

        setDetected({ emotion: topEmotion, mood: mappedMood, score });
      } catch (err) {
        console.error('Detection error:', err);
      }
    };

    const init = async () => {
      await loadModels();
      await startCamera();
      setLoading(false);
      intervalId = setInterval(detectLoop, 100);
    };

    init();

    return () => {
      console.log('Cleaning up FaceEmotionDetector');
      if (intervalId) clearInterval(intervalId);
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleStop = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setRunning(false);
  };

  const canUse = detected && detected.mood && detected.score > 0.5;

  return (
    <div className="modal-overlay">
      <div className="modal-content glass detector-modal">
        <div className="modal-header">
          <h3>✨ AI Mood Detector</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Initializing AI Models...</p>
          </div>
        ) : (
          <div className="detector-body">
            {error && <div className="error-msg">{error}</div>}

            <div className="camera-container">
              <div className="video-wrapper">
                <video ref={videoRef} autoPlay muted playsInline className="video-element" />
                <canvas ref={canvasRef} className="overlay-canvas" />
                {!detected.emotion && running && !error && (
                  <div className="no-face-overlay">
                    <p>Searching for face...</p>
                  </div>
                )}
              </div>
              
              <div className="detector-results">
                <div className="emotion-display card glass">
                  <h4>Detected Expression</h4>
                  <div className="current-emotion">
                    {detected.emotion ? (
                      <>
                        <span className="emotion-name">{detected.emotion}</span>
                        <span className="emotion-confidence">{(detected.score * 100).toFixed(0)}% Match</span>
                      </>
                    ) : (
                      <span className="searching-text">No face detected</span>
                    )}
                  </div>
                </div>

                <div className="detector-actions">
                  <button
                    className="btn btn-gradient"
                    disabled={!canUse}
                    onClick={() => {
                      onSelectMood(detected.mood);
                      onClose();
                    }}
                  >
                    Set as Mood
                  </button>
                  <button
                    className="btn btn-secondary"
                    disabled={!canUse}
                    onClick={() => {
                      onUseDetected(detected.mood);
                      onClose();
                    }}
                  >
                    Save Log Now
                  </button>
                  <button className="btn btn-danger-outline" onClick={handleStop} disabled={!running}>
                    Stop Camera
                  </button>
                  <button className="btn" onClick={onClose}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FaceEmotionDetector;

