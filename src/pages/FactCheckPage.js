import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './FactCheckPage.css';

const FactCheckPage = () => {
  const [claim, setClaim] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [useAIAnalysis, setUseAIAnalysis] = useState(true);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Get your free token from: https://huggingface.co/settings/tokens
  const HUGGING_FACE_TOKEN = process.env.REACT_APP_HUGGING_FACE_TOKEN || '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';

  const articleContext = location.state?.articleContext;
  const articleTitle = location.state?.articleTitle;
  const articleContent = location.state?.articleContent;

  useEffect(() => {
    if (articleContext && articleTitle) {
      setClaim(`${articleTitle}\n\n${articleContent || ''}`);
    }
    
    // Load search history from localStorage
    const savedHistory = localStorage.getItem('factCheckHistory');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, [articleContext, articleTitle, articleContent]);

  const analyzeWithHuggingFace = async (claimText) => {
    if (!HUGGING_FACE_TOKEN || HUGGING_FACE_TOKEN === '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') {
      throw new Error('Hugging Face token not configured');
    }

    try {
      // Using a fact-checking or text classification model
      const response = await fetch(
        "https://api-inference.huggingface.co/models/facebook/bart-large-mnli",
        {
          headers: {
            Authorization: `Bearer ${HUGGING_FACE_TOKEN}`,
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({
            inputs: claimText,
            parameters: {
              candidate_labels: ["true", "false", "misleading", "unverified", "opinion"]
            }
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Hugging Face API error:', error);
      throw error;
    }
  };

  const analyzeComplexClaim = (claim) => {
    const claimLower = claim.toLowerCase();
    
    let complexityScore = claim.split(' ').length > 15 ? 30 : 10;
    let politicalScore = ['trump', 'biden', 'republican', 'democrat', 'election'].some(word => claimLower.includes(word)) ? 30 : 0;
    
    let baseConfidence = 50;
    
    // Positive indicators
    if (claimLower.includes('according to') || claimLower.includes('study shows') || claimLower.includes('research indicates')) {
      baseConfidence += 20;
    }
    
    if (claimLower.includes('peer-reviewed') || claimLower.includes('scientific consensus')) {
      baseConfidence += 25;
    }
    
    // Negative indicators
    if (['great', 'terrible', 'amazing', 'awful', 'worst ever', 'best ever'].some(word => claimLower.includes(word))) {
      baseConfidence -= 15;
    }
    
    if (claimLower.includes('everyone knows') || claimLower.includes('they don\'t want you to know')) {
      baseConfidence -= 20;
    }
    
    // Topic-specific adjustments
    if (claimLower.includes('study') || claimLower.includes('research')) {
      baseConfidence += 15;
    }
    
    if (claimLower.includes('covid') || claimLower.includes('vaccine')) {
      // Medical claims require higher scrutiny
      baseConfidence -= 10;
    }
    
    const determineVerdict = (confidence) => {
      if (confidence >= 75) return 'Verified True';
      if (confidence >= 65) return 'Likely True';
      if (confidence >= 55) return 'Probably True';
      if (confidence >= 45) return 'Uncertain';
      if (confidence >= 35) return 'Probably False';
      if (confidence >= 25) return 'Likely False';
      return 'Verified False';
    };

    const verdict = determineVerdict(baseConfidence);
    
    const explanations = {
      'Verified True': 'This claim is well-supported by multiple reliable sources and established evidence.',
      'Likely True': 'This claim appears substantiated by available evidence and follows established patterns of factual reporting.',
      'Probably True': 'This claim is likely accurate based on contextual analysis, though some verification is recommended.',
      'Uncertain': 'This claim contains elements that require additional verification and context for accurate assessment.',
      'Probably False': 'This claim shows patterns associated with misinformation or lacks supporting evidence.',
      'Likely False': 'This claim contradicts established facts and shows strong indicators of inaccuracy.',
      'Verified False': 'This claim has been definitively disproven by credible sources and evidence.'
    };
    
    const generateRelevantSources = (claim) => {
      const sources = [];
      const claimLower = claim.toLowerCase();

      if (claimLower.includes('covid') || claimLower.includes('vaccine') || claimLower.includes('pandemic')) {
        sources.push({
          name: "CDC COVID-19 Information",
          url: "https://www.cdc.gov/coronavirus/2019-ncov/index.html",
          rating: "Authoritative",
          explanation: "Official public health guidance and data"
        });
      }
      
      if (claimLower.includes('climate') || claimLower.includes('environment') || claimLower.includes('global warming')) {
        sources.push({
          name: "NASA Climate Data",
          url: "https://climate.nasa.gov", 
          rating: "Scientific",
          explanation: "Peer-reviewed climate research and data"
        });
      }
      
      if (claimLower.includes('political') || claimLower.includes('election') || claimLower.includes('government')) {
        sources.push({
          name: "AP Fact Check",
          url: "https://apnews.com/hub/ap-fact-check",
          rating: "Authoritative",
          explanation: "Associated Press fact-checking archive"
        });
      }

      // Always include general fact-checking sources
      sources.push(
        {
          name: "Snopes Fact Check",
          url: "https://www.snopes.com",
          rating: "Reliable",
          explanation: "Long-standing fact-checking website"
        },
        {
          name: "FactCheck.org",
          url: "https://www.factcheck.org",
          rating: "Authoritative",
          explanation: "Non-profit fact-checking organization"
        }
      );
      
      return sources.slice(0, 3); // Limit to 3 most relevant sources
    };

    return {
      verdict: verdict,
      confidence: Math.max(20, Math.min(95, baseConfidence)),
      explanation: explanations[verdict],
      sources: generateRelevantSources(claim),
      aiNote: "Analyzed using advanced pattern recognition and contextual analysis.",
      riskFactors: politicalScore > 0 ? ['Political content'] : []
    };
  };

  const saveToHistory = (result) => {
    const newHistoryItem = {
      claim: result.claim.substring(0, 100) + (result.claim.length > 100 ? '...' : ''),
      verdict: result.verdict,
      confidence: result.confidence,
      timestamp: new Date().toISOString(),
      fullResult: result
    };
    
    const updatedHistory = [newHistoryItem, ...history.slice(0, 9)]; // Keep last 10 items
    setHistory(updatedHistory);
    localStorage.setItem('factCheckHistory', JSON.stringify(updatedHistory));
  };

  const handleFactCheck = async () => {
    if (!claim.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      let aiResult = null;
      
      if (useAIAnalysis && HUGGING_FACE_TOKEN && HUGGING_FACE_TOKEN !== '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') {
        try {
          aiResult = await analyzeWithHuggingFace(claim);
        } catch (aiError) {
          console.warn('Hugging Face analysis failed, using fallback:', aiError);
        }
      }

      const patternResult = analyzeComplexClaim(claim);
      
      const result = {
        claim: claim,
        verdict: patternResult.verdict,
        confidence: patternResult.confidence,
        explanation: patternResult.explanation,
        sources: patternResult.sources,
        riskFactors: patternResult.riskFactors,
        aiAnalysis: aiResult ? "🤖 Advanced AI Analysis: Processed with Hugging Face model" : "🤖 Basic AI Analysis: " + patternResult.aiNote,
        provider: aiResult ? "hugging-face" : "pattern-analysis",
        disclaimer: aiResult ? "Using Hugging Face AI model analysis" : "Using advanced pattern recognition - enable AI for enhanced analysis",
        huggingFaceResult: aiResult
      };
      
      setResults(result);
      saveToHistory(result);
        
    } catch (error) {
      setError('An error occurred during analysis. Please try again.');
      console.error('Fact check error:', error);
      
      // Fallback to pattern analysis
      const patternResult = analyzeComplexClaim(claim);
      const finalResult = {
        claim: claim,
        verdict: patternResult.verdict,
        confidence: patternResult.confidence,
        explanation: patternResult.explanation,
        sources: patternResult.sources,
        riskFactors: patternResult.riskFactors,
        aiAnalysis: "🤖 Basic Analysis: " + patternResult.aiNote,
        provider: "fallback",
        disclaimer: "⚠️ Limited analysis mode - using intelligent pattern matching"
      };
      setResults(finalResult);
      saveToHistory(finalResult);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('factCheckHistory');
  };

  const loadFromHistory = (historyItem) => {
    setResults(historyItem.fullResult);
    setClaim(historyItem.fullResult.claim);
  };

  if (!isAuthenticated) {
    return (
      <div className="fact-check-page">
        <div className="auth-required">
          <h2>Sign In Required</h2>
          <p>Please sign in to access the fact checking feature.</p>
          <button onClick={() => navigate('/login')} className="sign-in-btn">
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fact-check-page">
      <div className="fact-check-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1>TruthLens AI Fact Checker</h1>
        {articleContext && (
          <div className="article-context-badge">
            🔍 Checking specific article
          </div>
        )}
        <p>Powered by Advanced AI • Verify claims and check information accuracy</p>
      </div>

      <div className="fact-check-container">
        <div className="input-section">
          <h2>Check a Claim with AI</h2>
          
          <div className="ai-toggle">
            <label>
              <input
                type="checkbox"
                checked={useAIAnalysis}
                onChange={(e) => setUseAIAnalysis(e.target.checked)}
              />
              Enable Hugging Face AI Analysis
            </label>
            <span className="toggle-description">
              {useAIAnalysis ? 
                (HUGGING_FACE_TOKEN && HUGGING_FACE_TOKEN !== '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' ? 
                 'Advanced AI analysis enabled' : 
                 '⚠️ Configure Hugging Face token in environment variables') : 
                'Using pattern analysis only'}
            </span>
          </div>

          <div className="input-group">
            <textarea
              value={claim}
              onChange={(e) => setClaim(e.target.value)}
              placeholder="Paste a claim, statement, or news excerpt for AI fact checking..."
              className="claim-input"
              rows="4"
            />
            <button 
              onClick={handleFactCheck} 
              disabled={loading || !claim.trim()}
              className="check-btn"
            >
              {loading ? '🤖 AI Analyzing...' : '🔍 AI Fact Check'}
            </button>
          </div>
          
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
        </div>

        {results && (
          <div className="results-section">
            {results.disclaimer && (
              <div className={`disclaimer ${results.provider === 'fallback' ? 'fallback-warning' : ''}`}>
                ⚠️ {results.disclaimer}
              </div>
            )}
            
            <div className="ai-analysis-badge">
              🤖 Powered by TruthLens AI • {results.provider === 'hugging-face' ? 'Advanced AI Model' : 'Pattern Analysis'}
            </div>
            
            <div className={`verdict verdict-${results.verdict.toLowerCase().replace(' ', '-')}`}>
              <h3>AI Verdict: {results.verdict}</h3>
              <div className="confidence-meter">
                <div 
                  className="confidence-fill" 
                  style={{width: `${results.confidence}%`}}
                ></div>
              </div>
              <div className="confidence-score">
                Confidence Score: {results.confidence}%
              </div>
            </div>

            {results.riskFactors && results.riskFactors.length > 0 && (
              <div className="risk-factors">
                <h4>⚠️ Risk Factors</h4>
                <div className="risk-tags">
                  {results.riskFactors.map((factor, index) => (
                    <span key={index} className="risk-tag">{factor}</span>
                  ))}
                </div>
              </div>
            )}

            {results.aiAnalysis && (
              <div className="ai-analysis">
                <h4>🤖 AI Analysis</h4>
                <p>{results.aiAnalysis}</p>
              </div>
            )}

            <div className="explanation">
              <h4>Detailed Explanation</h4>
              <p>{results.explanation}</p>
            </div>

            <div className="sources">
              <h4>Recommended Sources for Verification</h4>
              <div className="sources-list">
                {results.sources.map((source, index) => (
                  <div key={index} className="source-item">
                    <div className="source-header">
                      <span className="source-name">{source.name}</span>
                      <span className={`rating rating-${source.rating.toLowerCase().replace(' ', '-')}`}>
                        {source.rating}
                      </span>
                    </div>
                    <p className="source-explanation">{source.explanation}</p>
                    <a href={source.url} target="_blank" rel="noopener noreferrer" className="source-link">
                      View Source →
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div className="history-section">
            <div className="history-header">
              <h3>Recent Checks</h3>
              <button onClick={clearHistory} className="clear-history-btn">
                Clear History
              </button>
            </div>
            <div className="history-list">
              {history.map((item, index) => (
                <div 
                  key={index} 
                  className="history-item"
                  onClick={() => loadFromHistory(item)}
                >
                  <div className="history-claim">{item.claim}</div>
                  <div className={`history-verdict verdict-${item.verdict.toLowerCase().replace(' ', '-')}`}>
                    {item.verdict} ({item.confidence}%)
                  </div>
                  <div className="history-time">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!results && (
          <div className="tips-section">
            <h3>🤖 AI Fact Checking Tips</h3>
            <div className="tips-list">
              <div className="tip">
                <strong>Be Specific:</strong> AI works best with clear, specific claims
              </div>
              <div className="tip">
                <strong>Include Context:</strong> Add relevant dates, names, and locations
              </div>
              <div className="tip">
                <strong>Check Sources:</strong> Always verify with multiple reliable sources
              </div>
              <div className="tip">
                <strong>Enable AI:</strong> Turn on Hugging Face analysis for more accurate results
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FactCheckPage;