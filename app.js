
/*const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const roomPasswords = {
  "friends": "1234",
  "devs": "abcd",
};

// Set EJS as the view engine
app.set("view engine", "ejs");

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// Route to main page
app.get("/", (req, res) => {
  res.render("index");
});

// ✅ Single connection handler
io.on("connection", (socket) => {
  console.log("New client connected");

  // Join a specific room
  socket.on("join-room", ({ username, room, password }) => {
    const roomPassword = roomPasswords[room];
    
    if(!roomPassword){
        socket.emit("no-entry")
    return;
}
    if( roomPassword !== password){
    socket.emit("no-welcome", "incorrect-password" );
return;
}


    socket.join(room);
    socket.data.username = username;
    socket.data.room = room;

    socket.emit("welcome", `Welcome to room "${room}", ${username}!`);

    socket.to(room).emit("receive-message", {
      username: "System",
      message: `${username} has joined the room.`,
    });

    // Handle message sending
    //socket.on("send-message", ({ message }) => {
      //io.to(room).emit("receive-message", {
      // username,
       // message,
    //  });
  //  });

    // Handle location sharing
    socket.on("send-location", (data) => {
      io.to(room).emit("receive-location", {
        id: socket.id,
        username,
        ...data,
      });
    });

    // Handle disconnect
    socket.on("disconnect", () => {
      io.to(room).emit("receive-message", {
        username: "System",
        message: `${username} has left the room.`,
      });
    });
  });
});

// Start server
server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
*/
import React, { useState, useEffect, useRef } from 'react';
import { Play, Brain, Users, Globe, Clock, Download } from 'lucide-react';

const CognitiveExperimentPlatform = () => {
  const [currentScreen, setCurrentScreen] = useState('welcome');
  const [experimentData, setExperimentData] = useState([]);
  const [trialNumber, setTrialNumber] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [participantInfo, setParticipantInfo] = useState({
    age: '',
    gender: '',
    location: ''
  });

  // Reaction Time Task States
  const [showStimulus, setShowStimulus] = useState(false);
  const [stimulusType, setStimulusType] = useState('');
  const [waitingForResponse, setWaitingForResponse] = useState(false);

  const totalTrials = 10;

  // Start experiment
  const startExperiment = () => {
    if (!participantInfo.age || !participantInfo.gender) {
      alert('Please fill in all demographic information');
      return;
    }
    setCurrentScreen('instructions');
  };

  const beginTrials = () => {
    setCurrentScreen('experiment');
    setTrialNumber(0);
    setExperimentData([]);
    startTrial();
  };

  const startTrial = () => {
    setShowStimulus(false);
    setWaitingForResponse(false);
    
    // Random delay between 1-3 seconds before showing stimulus
    const delay = 1000 + Math.random() * 2000;
    
    setTimeout(() => {
      const types = ['circle', 'square', 'triangle'];
      const randomType = types[Math.floor(Math.random() * types.length)];
      setStimulusType(randomType);
      setShowStimulus(true);
      setStartTime(performance.now());
      setWaitingForResponse(true);
    }, delay);
  };

  const handleResponse = (response) => {
    if (!waitingForResponse) return;
    
    const reactionTime = performance.now() - startTime;
    const isCorrect = response === stimulusType;
    
    const trialData = {
      trialNumber: trialNumber + 1,
      stimulus: stimulusType,
      response: response,
      reactionTime: Math.round(reactionTime),
      correct: isCorrect,
      timestamp: new Date().toISOString()
    };
    
    setExperimentData(prev => [...prev, trialData]);
    setShowStimulus(false);
    setWaitingForResponse(false);
    
    if (trialNumber + 1 < totalTrials) {
      setTrialNumber(trialNumber + 1);
      setTimeout(startTrial, 1000);
    } else {
      setCurrentScreen('results');
    }
  };

  // Keyboard handler for faster responses
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!waitingForResponse || currentScreen !== 'experiment') return;
      
      const keyMap = {
        'c': 'circle',
        's': 'square',
        't': 'triangle'
      };
      
      if (keyMap[e.key.toLowerCase()]) {
        handleResponse(keyMap[e.key.toLowerCase()]);
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [waitingForResponse, currentScreen, startTime, trialNumber]);

  const downloadResults = () => {
    const results = {
      participantInfo,
      experimentData,
      summary: {
        totalTrials: experimentData.length,
        accuracy: (experimentData.filter(t => t.correct).length / experimentData.length * 100).toFixed(1),
        meanRT: (experimentData.reduce((sum, t) => sum + t.reactionTime, 0) / experimentData.length).toFixed(0)
      }
    };
    
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `experiment_results_${Date.now()}.json`;
    a.click();
  };

  // Render stimulus
  const renderStimulus = () => {
    const shapes = {
      circle: (
        <div className="w-32 h-32 bg-blue-500 rounded-full shadow-lg"></div>
      ),
      square: (
        <div className="w-32 h-32 bg-green-500 shadow-lg"></div>
      ),
      triangle: (
        <div className="w-0 h-0 border-l-[64px] border-l-transparent border-r-[64px] border-r-transparent border-b-[110px] border-b-red-500 shadow-lg"></div>
      )
    };
    
    return shapes[stimulusType];
  };

  // Welcome Screen
  if (currentScreen === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-purple-100 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <Brain className="w-12 h-12 text-indigo-600" />
              <h1 className="text-4xl font-bold text-gray-800">Web-Based Cognitive Experiment Platform</h1>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-indigo-50 p-6 rounded-xl">
                <Globe className="w-8 h-8 text-indigo-600 mb-3" />
                <h3 className="font-semibold text-lg mb-2">Accessible Anywhere</h3>
                <p className="text-gray-600">No specialized equipment needed. Run experiments directly in any modern web browser.</p>
              </div>
              
              <div className="bg-purple-50 p-6 rounded-xl">
                <Users className="w-8 h-8 text-purple-600 mb-3" />
                <h3 className="font-semibold text-lg mb-2">Diverse Participants</h3>
                <p className="text-gray-600">Reach larger, more representative samples across different demographics and locations.</p>
              </div>
              
              <div className="bg-blue-50 p-6 rounded-xl">
                <Clock className="w-8 h-8 text-blue-600 mb-3" />
                <h3 className="font-semibold text-lg mb-2">Millisecond Precision</h3>
                <p className="text-gray-600">High-precision timing using performance.now() API for accurate reaction time measurements.</p>
              </div>
              
              <div className="bg-green-50 p-6 rounded-xl">
                <Download className="w-8 h-8 text-green-600 mb-3" />
                <h3 className="font-semibold text-lg mb-2">Easy Data Export</h3>
                <p className="text-gray-600">Download results in JSON format for analysis in your preferred statistical software.</p>
              </div>
            </div>

            <div className="bg-gray-50 p-6 rounded-xl mb-6">
              <h2 className="text-xl font-semibold mb-4">Participant Information</h2>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Age</label>
                  <input
                    type="number"
                    value={participantInfo.age}
                    onChange={(e) => setParticipantInfo({...participantInfo, age: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter age"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Gender</label>
                  <select
                    value={participantInfo.gender}
                    onChange={(e) => setParticipantInfo({...participantInfo, gender: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Location</label>
                  <input
                    type="text"
                    value={participantInfo.location}
                    onChange={(e) => setParticipantInfo({...participantInfo, location: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="City, Country"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={startExperiment}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-3 transition-colors"
            >
              <Play className="w-6 h-6" />
              Begin Experiment
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Instructions Screen
  if (currentScreen === 'instructions') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-purple-100 p-8 flex items-center justify-center">
        <div className="max-w-2xl bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-3xl font-bold mb-6 text-gray-800">Experiment Instructions</h2>
          
          <div className="space-y-4 mb-8 text-gray-700">
            <p className="text-lg">Welcome to the Shape Recognition Task!</p>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="font-semibold mb-2">Your Task:</p>
              <p>Shapes will appear on the screen. Respond as quickly and accurately as possible by pressing the corresponding key:</p>
              <ul className="mt-3 space-y-2 ml-4">
                <li><span className="font-mono bg-gray-200 px-2 py-1 rounded">C</span> - Circle (Blue)</li>
                <li><span className="font-mono bg-gray-200 px-2 py-1 rounded">S</span> - Square (Green)</li>
                <li><span className="font-mono bg-gray-200 px-2 py-1 rounded">T</span> - Triangle (Red)</li>
              </ul>
            </div>
            
            <div className="bg-yellow-50 p-4 rounded-lg">
              <p className="font-semibold mb-2">Important:</p>
              <ul className="list-disc ml-6 space-y-1">
                <li>Keep your fingers on the C, S, and T keys</li>
                <li>There will be a short delay before each shape appears</li>
                <li>Respond as quickly as possible without sacrificing accuracy</li>
                <li>You will complete {totalTrials} trials</li>
              </ul>
            </div>
          </div>

          <button
            onClick={beginTrials}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-xl transition-colors"
          >
            Start Task
          </button>
        </div>
      </div>
    );
  }

  // Experiment Screen
  if (currentScreen === 'experiment') {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center">
        <div className="absolute top-8 text-white text-xl">
          Trial {trialNumber + 1} of {totalTrials}
        </div>
        
        <div className="flex items-center justify-center h-64">
          {showStimulus ? renderStimulus() : (
            <div className="text-white text-2xl">Get Ready...</div>
          )}
        </div>

        <div className="absolute bottom-8 flex gap-4">
          <div className="bg-gray-800 text-white px-6 py-3 rounded-lg">
            <span className="font-mono">C</span> - Circle
          </div>
          <div className="bg-gray-800 text-white px-6 py-3 rounded-lg">
            <span className="font-mono">S</span> - Square
          </div>
          <div className="bg-gray-800 text-white px-6 py-3 rounded-lg">
            <span className="font-mono">T</span> - Triangle
          </div>
        </div>
      </div>
    );
  }

  // Results Screen
  if (currentScreen === 'results') {
    const accuracy = (experimentData.filter(t => t.correct).length / experimentData.length * 100).toFixed(1);
    const meanRT = (experimentData.reduce((sum, t) => sum + t.reactionTime, 0) / experimentData.length).toFixed(0);
    const correctTrials = experimentData.filter(t => t.correct);
    const meanCorrectRT = correctTrials.length > 0 
      ? (correctTrials.reduce((sum, t) => sum + t.reactionTime, 0) / correctTrials.length).toFixed(0)
      : 0;

    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-purple-100 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-3xl font-bold mb-6 text-gray-800">Experiment Complete!</h2>
            
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-green-50 p-6 rounded-xl text-center">
                <div className="text-4xl font-bold text-green-600 mb-2">{accuracy}%</div>
                <div className="text-gray-600">Accuracy</div>
              </div>
              <div className="bg-blue-50 p-6 rounded-xl text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">{meanRT}ms</div>
                <div className="text-gray-600">Mean RT (All)</div>
              </div>
              <div className="bg-purple-50 p-6 rounded-xl text-center">
                <div className="text-4xl font-bold text-purple-600 mb-2">{meanCorrectRT}ms</div>
                <div className="text-gray-600">Mean RT (Correct)</div>
              </div>
            </div>

            <div className="bg-gray-50 p-6 rounded-xl mb-6 max-h-96 overflow-y-auto">
              <h3 className="font-semibold text-lg mb-4">Trial Details</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="py-2 text-left">Trial</th>
                    <th className="py-2 text-left">Stimulus</th>
                    <th className="py-2 text-left">Response</th>
                    <th className="py-2 text-left">RT (ms)</th>
                    <th className="py-2 text-left">Correct</th>
                  </tr>
                </thead>
                <tbody>
                  {experimentData.map((trial, idx) => (
                    <tr key={idx} className="border-b">
                      <td className="py-2">{trial.trialNumber}</td>
                      <td className="py-2 capitalize">{trial.stimulus}</td>
                      <td className="py-2 capitalize">{trial.response}</td>
                      <td className="py-2">{trial.reactionTime}</td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded text-xs ${trial.correct ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                          {trial.correct ? '✓' : '✗'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex gap-4">
              <button
                onClick={downloadResults}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-3 transition-colors"
              >
                <Download className="w-5 h-5" />
                Download Results
              </button>
              <button
                onClick={() => setCurrentScreen('welcome')}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-xl transition-colors"
              >
                New Experiment
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
};

export default CognitiveExperimentPlatform;