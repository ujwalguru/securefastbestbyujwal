import { useState, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface PatternLockProps {
  onPatternComplete: (pattern: number[]) => void;
  className?: string;
  disabled?: boolean;
  patternStrength?: 'weak' | 'medium' | 'strong';
}

interface Point {
  x: number;
  y: number;
}

export default function PatternLock({ 
  onPatternComplete, 
  className, 
  disabled = false,
  patternStrength
}: PatternLockProps) {
  const [selectedDots, setSelectedDots] = useState<number[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<Point[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);
  const gridSize = 3;
  const dotRadius = 20;
  const spacing = 80;

  const getDotPosition = (index: number): Point => {
    const row = Math.floor(index / gridSize);
    const col = index % gridSize;
    return {
      x: col * spacing + spacing,
      y: row * spacing + spacing
    };
  };

  const handleDotClick = useCallback((dotIndex: number) => {
    if (disabled || selectedDots.includes(dotIndex)) return;
    
    const newSelectedDots = [...selectedDots, dotIndex];
    setSelectedDots(newSelectedDots);
    
    const dotPosition = getDotPosition(dotIndex);
    setCurrentPath(prev => [...prev, dotPosition]);
    
    if (newSelectedDots.length >= 4) {
      setTimeout(() => {
        onPatternComplete(newSelectedDots);
        setSelectedDots([]);
        setCurrentPath([]);
        setIsDrawing(false);
      }, 100);
    }
  }, [selectedDots, disabled, onPatternComplete]);

  const handleMouseDown = (dotIndex: number) => {
    if (disabled) return;
    setIsDrawing(true);
    setSelectedDots([dotIndex]);
    const dotPosition = getDotPosition(dotIndex);
    setCurrentPath([dotPosition]);
  };

  const handleMouseUp = () => {
    if (selectedDots.length > 0) {
      onPatternComplete(selectedDots);
      setTimeout(() => {
        setSelectedDots([]);
        setCurrentPath([]);
        setIsDrawing(false);
      }, 100);
    }
  };

  const getStrengthColor = () => {
    switch (patternStrength) {
      case 'weak': return 'text-destructive';
      case 'medium': return 'text-warning';
      case 'strong': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  const getStrengthText = () => {
    switch (patternStrength) {
      case 'weak': return 'Weak pattern - consider more complex pattern';
      case 'medium': return 'Medium strength pattern';
      case 'strong': return 'Strong pattern';
      default: return 'Draw a pattern to connect the dots';
    }
  };

  return (
    <div className={cn("flex flex-col items-center space-y-4", className)}>
      <div className="relative">
        <svg
          ref={svgRef}
          width={spacing * 4}
          height={spacing * 4}
          className="border rounded-lg bg-card"
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Path lines */}
          {currentPath.length > 1 && (
            <path
              d={`M ${currentPath.map(p => `${p.x},${p.y}`).join(' L ')}`}
              stroke="hsl(var(--primary))"
              strokeWidth="3"
              fill="none"
              className="animate-in fade-in duration-200"
            />
          )}
          
          {/* Dots */}
          {Array.from({ length: 9 }, (_, i) => {
            const position = getDotPosition(i);
            const isSelected = selectedDots.includes(i);
            
            return (
              <circle
                key={i}
                cx={position.x}
                cy={position.y}
                r={dotRadius}
                className={cn(
                  "cursor-pointer transition-all duration-200 hover-elevate",
                  isSelected 
                    ? "fill-primary stroke-primary-border stroke-2" 
                    : "fill-muted stroke-border stroke-1 hover:fill-accent"
                )}
                onMouseDown={() => handleMouseDown(i)}
                onMouseEnter={() => isDrawing && handleDotClick(i)}
                onClick={() => !isDrawing && handleDotClick(i)}
                data-testid={`pattern-dot-${i}`}
              />
            );
          })}
        </svg>
      </div>
      
      <div className={cn("text-sm text-center", getStrengthColor())}>
        {getStrengthText()}
      </div>
      
      {selectedDots.length > 0 && (
        <div className="text-xs text-muted-foreground">
          Pattern: {selectedDots.join(' → ')}
        </div>
      )}
    </div>
  );
}