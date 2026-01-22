import './App.css';
import { useState, useEffect } from "react";
import axios from "axios";
import Canvas from './components/Canvas';

function App() {
  const [students, setStudents] = useState([]);
  const [showCanvas, setShowCanvas] = useState(true);

  useEffect(() => {
    async function getAllStudent() {
      try {
        const students = await axios.get("http://127.0.0.1:8000/api/student/");
        console.log(students.data);
        setStudents(students.data);
      } catch (error) {
        console.log(error);
      }
    }
    getAllStudent();
  }, []);

  return (
    <div className="container">
      <header>
        <h1>Connect React JS to Django</h1>
        <div className="header-controls">
          <button 
            onClick={() => setShowCanvas(!showCanvas)}
            className="toggle-button"
          >
            {showCanvas ? '隐藏画布' : '显示画布'}
          </button>
        </div>
      </header>
      
      {showCanvas && <Canvas />}
      
      {!showCanvas && (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student, i) => (
              <tr key={i}>
                <td>{student.stuname}</td>
                <td>{student.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
