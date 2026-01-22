import React, { useRef, useState, useEffect } from 'react';
import './Canvas.css';

const Canvas = () => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState('draw'); // 'draw', 'node', 'edge'
  const [currentColor, setCurrentColor] = useState('#000000');
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [nodeParams, setNodeParams] = useState({ label: '', type: 'default' });
  const [startNode, setStartNode] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      draw();
    };
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [nodes, edges]);

  const draw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw edges
    edges.forEach(edge => {
      const start = nodes.find(node => node.id === edge.startNodeId);
      const end = nodes.find(node => node.id === edge.endNodeId);
      
      if (start && end) {
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.strokeStyle = edge.color || currentColor;
        ctx.lineWidth = edge.type === 'dashed' ? 2 : 1;
        ctx.setLineDash(edge.type === 'dashed' ? [5, 5] : []);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
    
    // Draw nodes
    nodes.forEach(node => {
      ctx.beginPath();
      ctx.arc(node.x, node.y, 20, 0, 2 * Math.PI);
      ctx.fillStyle = node.color || currentColor;
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Draw node label
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.label || 'Node', node.x, node.y);
      
      // Highlight selected node
      if (selectedNode && selectedNode.id === node.id) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, 25, 0, 2 * Math.PI);
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
  };

  const getMousePosition = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const findNodeAtPosition = (x, y) => {
    return nodes.find(node => {
      const distance = Math.sqrt(Math.pow(node.x - x, 2) + Math.pow(node.y - y, 2));
      return distance <= 20;
    });
  };

  const handleMouseDown = (e) => {
    const { x, y } = getMousePosition(e);
    
    if (currentTool === 'node') {
      // Create new node
      const newNode = {
        id: Date.now(),
        x,
        y,
        label: nodeParams.label,
        type: nodeParams.type,
        color: currentColor,
        ...nodeParams
      };
      setNodes([...nodes, newNode]);
      setNodeParams({ label: '', type: 'default' });
    } else if (currentTool === 'edge') {
      // Select start node for edge
      const node = findNodeAtPosition(x, y);
      if (node) {
        setStartNode(node);
      }
    } else if (currentTool === 'draw') {
      // Start free drawing
      setIsDrawing(true);
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else {
      // Select node
      const node = findNodeAtPosition(x, y);
      setSelectedNode(node);
    }
  };

  const handleMouseMove = (e) => {
    const { x, y } = getMousePosition(e);
    
    if (currentTool === 'draw' && isDrawing) {
      // Continue free drawing
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.lineTo(x, y);
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  };

  const handleMouseUp = (e) => {
    if (currentTool === 'draw') {
      setIsDrawing(false);
    } else if (currentTool === 'edge' && startNode) {
      // Create edge between start and end node
      const { x, y } = getMousePosition(e);
      const endNode = findNodeAtPosition(x, y);
      
      if (endNode && endNode.id !== startNode.id) {
        const newEdge = {
          id: Date.now(),
          startNodeId: startNode.id,
          endNodeId: endNode.id,
          type: 'solid',
          color: currentColor
        };
        setEdges([...edges, newEdge]);
      }
      
      setStartNode(null);
    }
  };

  const handleMouseLeave = () => {
    if (currentTool === 'draw') {
      setIsDrawing(false);
    }
  };

  const updateNodeParams = (e) => {
    const { name, value } = e.target;
    setNodeParams(prev => ({ ...prev, [name]: value }));
  };

  const exportData = () => {
    const data = {
      nodes,
      edges
    };
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'canvas-data.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearCanvas = () => {
    setNodes([]);
    setEdges([]);
    setSelectedNode(null);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="canvas-container">
      <div className="canvas-toolbar">
        <div className="tool-group">
          <label>工具:</label>
          <select value={currentTool} onChange={(e) => setCurrentTool(e.target.value)}>
            <option value="draw">自由绘制</option>
            <option value="node">创建节点</option>
            <option value="edge">创建边</option>
            <option value="select">选择</option>
          </select>
        </div>
        
        <div className="tool-group">
          <label>颜色:</label>
          <input 
            type="color" 
            value={currentColor} 
            onChange={(e) => setCurrentColor(e.target.value)} 
          />
        </div>
        
        {currentTool === 'node' && (
          <div className="tool-group">
            <label>节点标签:</label>
            <input 
              type="text" 
              name="label" 
              value={nodeParams.label} 
              onChange={updateNodeParams} 
              placeholder="输入节点标签"
            />
          </div>
        )}
        
        {currentTool === 'node' && (
          <div className="tool-group">
            <label>节点类型:</label>
            <select 
              name="type" 
              value={nodeParams.type} 
              onChange={updateNodeParams}
            >
              <option value="default">默认</option>
              <option value="input">输入</option>
              <option value="output">输出</option>
              <option value="process">处理</option>
            </select>
          </div>
        )}
        
        <div className="tool-group">
          <button onClick={exportData}>导出数据</button>
          <button onClick={clearCanvas}>清空画布</button>
        </div>
      </div>
      
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        className="canvas"
      />
      
      {selectedNode && (
        <div className="node-properties">
          <h3>节点属性</h3>
          <div className="property-group">
            <label>标签:</label>
            <input 
              type="text" 
              value={selectedNode.label} 
              onChange={(e) => {
                const updatedNodes = nodes.map(node => 
                  node.id === selectedNode.id 
                    ? { ...node, label: e.target.value }
                    : node
                );
                setNodes(updatedNodes);
                setSelectedNode({ ...selectedNode, label: e.target.value });
              }}
            />
          </div>
          <div className="property-group">
            <label>类型:</label>
            <select 
              value={selectedNode.type} 
              onChange={(e) => {
                const updatedNodes = nodes.map(node => 
                  node.id === selectedNode.id 
                    ? { ...node, type: e.target.value }
                    : node
                );
                setNodes(updatedNodes);
                setSelectedNode({ ...selectedNode, type: e.target.value });
              }}
            >
              <option value="default">默认</option>
              <option value="input">输入</option>
              <option value="output">输出</option>
              <option value="process">处理</option>
            </select>
          </div>
          <div className="property-group">
            <label>颜色:</label>
            <input 
              type="color" 
              value={selectedNode.color} 
              onChange={(e) => {
                const updatedNodes = nodes.map(node => 
                  node.id === selectedNode.id 
                    ? { ...node, color: e.target.value }
                    : node
                );
                setNodes(updatedNodes);
                setSelectedNode({ ...selectedNode, color: e.target.value });
              }}
            />
          </div>
          <button 
            onClick={() => {
              const updatedNodes = nodes.filter(node => node.id !== selectedNode.id);
              const updatedEdges = edges.filter(
                edge => edge.startNodeId !== selectedNode.id && edge.endNodeId !== selectedNode.id
              );
              setNodes(updatedNodes);
              setEdges(updatedEdges);
              setSelectedNode(null);
            }}
          >
            删除节点
          </button>
        </div>
      )}
    </div>
  );
};

export default Canvas;