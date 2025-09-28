import PatternLock from '../PatternLock';
import { useState } from 'react';

export default function PatternLockExample() {
  const [lastPattern, setLastPattern] = useState<number[]>([]);
  const [patternStrength, setPatternStrength] = useState<'weak' | 'medium' | 'strong'>('weak');

  const handlePatternComplete = (pattern: number[]) => {
    console.log('Pattern completed:', pattern);
    setLastPattern(pattern);
    
    // Simple pattern strength calculation
    if (pattern.length >= 6) {
      setPatternStrength('strong');
    } else if (pattern.length >= 4) {
      setPatternStrength('medium');
    } else {
      setPatternStrength('weak');
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">Pattern Lock Component</h3>
        <p className="text-muted-foreground">Draw a pattern to connect at least 4 dots</p>
      </div>
      
      <PatternLock 
        onPatternComplete={handlePatternComplete}
        patternStrength={patternStrength}
        className="mx-auto"
      />
      
      {lastPattern.length > 0 && (
        <div className="text-center text-sm text-muted-foreground">
          Last completed pattern: {lastPattern.join(' → ')}
        </div>
      )}
    </div>
  );
}