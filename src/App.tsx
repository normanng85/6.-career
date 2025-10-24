import React, { useState, useEffect } from 'react';
import { Briefcase, DollarSign, Award, CheckCircle2, Circle, Upload, FileText, AlertCircle, Target, Loader2, ExternalLink } from 'lucide-react';

export default function CareerPivotApp() {
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [skillWeights, setSkillWeights] = useState<Record<string, number>>({});
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [interestRankings, setInterestRankings] = useState<Record<string, number>>({});
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [valueRankings, setValueRankings] = useState<Record<string, number>>({});
  const [detectedSkills, setDetectedSkills] = useState<any[]>([]);
  const [analyzingResume, setAnalyzingResume] = useState<boolean>(false);
  const [resumeUploaded, setResumeUploaded] = useState<boolean>(false);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<string>('skills');
  const [expandedCareer, setExpandedCareer] = useState<number | null>(null);
  const [careers, setCareers] = useState<any[]>([]);
  const [loadingCareers, setLoadingCareers] = useState<boolean>(true);
  const [careerError, setCareerError] = useState<string | null>(null);
  const [onetEnabled, setOnetEnabled] = useState<boolean>(false);

  // O*NET API Configuration
  // Your O*NET credentials are configured below
  const ONET_USERNAME = 'normaneng@gmail.com'; // Your O*NET username
  const ONET_PASSWORD = 'm&a27P%evM^bvPSL'; // Your O*NET password
  const ONET_BASE_URL = 'https://services.onetcenter.org/ws';

  const skills = {
    'Leadership': ['Team Leadership', 'Project Management', 'Strategic Planning'],
    'Communication': ['Written Communication', 'Client Relations', 'Presentation Skills'],
    'Technical': ['Data Analysis', 'Programming', 'Quality Assurance'],
    'Creative': ['Problem Solving', 'Innovation', 'Content Creation'],
    'Operational': ['Process Improvement', 'Customer Service', 'Training & Development']
  };

  const interests = ['Working with Technology', 'Helping People', 'Creating & Designing', 'Analyzing Data', 'Managing Projects', 'Teaching & Mentoring'];
  const values = ['Work-Life Balance', 'High Income Potential', 'Job Security', 'Making a Difference', 'Flexibility & Remote Work', 'Career Growth'];

  // Core careers (fallback if external fetch fails)
  const coreCareers = [
    {title:'Data Scientist',desc:'Analyze data to drive decisions',skills:['Data Analysis','Problem Solving','Programming'],interests:['Working with Technology','Analyzing Data'],values:['High Income Potential','Career Growth'],growth:36,salary:'$108k/yr',range:'75k-145k',edu:'Bachelor\'s',time:'6-12mo',remote:true,from:['Business Analyst','Data Analyst'],resources:{},hidden:false,onetCode:'15-2051.00'},
    {title:'Software Developer',desc:'Create applications',skills:['Programming','Problem Solving','Project Management'],interests:['Working with Technology','Creating & Designing'],values:['High Income Potential','Flexibility & Remote Work'],growth:25,salary:'$130k/yr',range:'85k-180k',edu:'Bachelor\'s CS',time:'6-18mo',remote:true,from:['IT Support','QA Tester'],resources:{},hidden:false,onetCode:'15-1252.00'},
    {title:'Product Manager',desc:'Guide product strategy',skills:['Strategic Planning','Project Management','Problem Solving'],interests:['Managing Projects','Working with Technology'],values:['High Income Potential','Career Growth'],growth:10,salary:'$125k/yr',range:'90k-175k',edu:'Bachelor\'s',time:'4-8mo',remote:true,from:['Project Manager','Business Analyst'],resources:{},hidden:false,onetCode:'11-3021.00'},
    {title:'UX Designer',desc:'Design user experiences',skills:['Problem Solving','Client Relations','Content Creation'],interests:['Creating & Designing','Working with Technology'],values:['Flexibility & Remote Work','Career Growth'],growth:16,salary:'$99k/yr',range:'65k-140k',edu:'Bachelor\'s Design',time:'4-8mo',remote:true,from:['Graphic Designer'],resources:{},hidden:false,onetCode:'15-1255.00'},
    {title:'Digital Marketing Manager',desc:'Lead online marketing',skills:['Strategic Planning','Content Creation','Data Analysis'],interests:['Creating & Designing','Analyzing Data'],values:['Career Growth','Flexibility & Remote Work'],growth:10,salary:'$75k/yr',range:'55k-110k',edu:'Bachelor\'s Marketing',time:'3-6mo',remote:true,from:['Marketing Specialist'],resources:{},hidden:false,onetCode:'11-2021.00'}
  ];

  // Fetch O*NET data for a specific occupation
  const fetchOnetOccupation = async (onetCode: string) => {
    try {
      const auth = btoa(`${ONET_USERNAME}:${ONET_PASSWORD}`);
      const response = await fetch(`${ONET_BASE_URL}/mnm/careers/${onetCode}`, {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Accept': 'application/json'
        }
      });
      
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error('O*NET fetch error:', error);
      return null;
    }
  };

  // Enrich careers with O*NET data
  const enrichCareerWithOnet = async (career: any) => {
    if (!onetEnabled || !career.onetCode) {
      return career;
    }

    const onetData = await fetchOnetOccupation(career.onetCode);
    if (!onetData || !onetData.career) return career;

    const onet = onetData.career;
    
    return {
      ...career,
      onetEnriched: true,
      onetData: {
        outlook: onet.outlook || {},
        education: onet.education || {},
        brightOutlook: onet.bright_outlook || false,
        tasks: onet.tasks ? onet.tasks.slice(0, 5) : [],
        knowledge: onet.knowledge ? onet.knowledge.slice(0, 5) : [],
        skills: onet.skills ? onet.skills.slice(0, 5) : [],
        abilities: onet.abilities ? onet.abilities.slice(0, 5) : [],
        technology: onet.technology ? onet.technology.slice(0, 5) : [],
        wages: onet.wages || {}
      }
    };
  };

  // Fetch careers from GitHub or use core careers
  useEffect(() => {
    const fetchCareers = async () => {
      try {
        const response = await fetch('https://raw.githubusercontent.com/normanng85/careers-database/refs/heads/main/career.json');
        
        if (!response.ok) {
          throw new Error('Failed to fetch careers');
        }
        
        const data = await response.json();
        
        // O*NET is configured with real credentials
        const onetConfigured = true;
        setOnetEnabled(onetConfigured);
        
        // Optionally enrich first 10 careers with O*NET data
        if (onetConfigured) {
          const enrichedData = await Promise.all(
            data.slice(0, 10).map((career: any) => enrichCareerWithOnet(career))
          );
          setCareers([...enrichedData, ...data.slice(10)]);
        } else {
          setCareers(data);
        }
        
        setLoadingCareers(false);
      } catch (error) {
        console.error('Error loading careers:', error);
        setCareerError('Using core careers - Configure O*NET API for enhanced data');
        setCareers(coreCareers);
        setLoadingCareers(false);
      }
    };

    fetchCareers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getMatches = () => {
    return careers.map((c: any) => {
      let score = 0;
      c.skills.forEach((s: any) => { if (selectedSkills.includes(s)) score += ((skillWeights[s] || 70) / 100) * 3; });
      c.interests.forEach((i: any) => { if (selectedInterests.includes(i)) score += interestRankings[i] === 1 ? 5 : interestRankings[i] === 2 ? 3 : interestRankings[i] === 3 ? 2 : 1; });
      c.values.forEach((v: any) => { if (selectedValues.includes(v)) score += valueRankings[v] === 1 ? 5 : valueRankings[v] === 2 ? 3 : valueRankings[v] === 3 ? 2 : 1; });
      return { ...c, score: Math.round(score), sm: c.skills.filter((s: any) => selectedSkills.includes(s)).length };
    }).filter((c: any) => c.score > 0).sort((a: any, b: any) => b.score - a.score);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setAnalyzingResume(true);
    setResumeUploaded(true);
    
    try {
      const allSkills = Object.values(skills).flat();
      let messages = [];
      
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (reader.result && typeof reader.result === 'string') {
              resolve(reader.result.split(',')[1]);
            } else {
              reject(new Error('Failed to read file'));
            }
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        
        messages = [{
          role: "user",
          content: [{
            type: "document",
            source: { type: "base64", media_type: "application/pdf", data: base64Data }
          }, {
            type: "text",
            text: `Analyze resume, find top 10 skills from: ${allSkills.join(', ')}. Return ONLY JSON: [{"skill":"Team Leadership","confidence":88}]`
          }]
        }];
      } else {
        let content = await file.text();
        messages = [{
          role: "user",
          content: `Find top 10 skills from: ${allSkills.join(', ')}\n\nResume: ${content.substring(0, 5000)}\n\nReturn ONLY JSON: [{"skill":"Team Leadership","confidence":88}]`
        }];
      }
      
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1500,
          messages: messages
        })
      });

      if (!response.ok) throw new Error('API error');
      
      const data = await response.json();
      let text = data.content[0].text.trim().replace(/```json|```/g, '').trim();
      const match = text.match(/\[[\s\S]*\]/);
      if (match) text = match[0];
      
      const parsed = JSON.parse(text);
      const skillsData = parsed.map((s: any) => ({ skill: s.skill, confidence: s.confidence }));
      setDetectedSkills(skillsData);
      
      const weights: Record<string, number> = {};
      skillsData.forEach((s: any) => { weights[s.skill] = s.confidence; });
      setSkillWeights(weights);
      setSelectedSkills(skillsData.map((s: any) => s.skill));
      setAnalyzingResume(false);
    } catch (error) {
      console.error('Resume analysis error:', error);
      setAnalyzingResume(false);
    }
  };

  const canProceed = () => {
    if (currentStep === 'skills') return selectedSkills.length >= 3;
    if (currentStep === 'interests') return selectedInterests.length >= 2;
    if (currentStep === 'values') return selectedValues.length >= 2;
    return false;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
            <Briefcase className="w-10 h-10 text-blue-600" />
            Career Pivot Finder
          </h1>
          <p className="text-gray-600">Upload resume for AI skill detection, then match with {careers.length}+ careers</p>
          {onetEnabled && <p className="text-xs text-green-600 mt-1">✓ O*NET Integration Enabled</p>}
          {careerError && <p className="text-xs text-amber-600 mt-1">{careerError}</p>}
        </div>

        {loadingCareers && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
            <p>Loading career database...</p>
          </div>
        )}

        {!showResults && !loadingCareers && (
          <>
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Upload className="w-6 h-6" />
                Step 1: Upload Resume (Optional)
              </h2>
              <label className="block w-full p-6 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition">
                <div className="text-center">
                  <FileText className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {resumeUploaded ? '✓ Resume uploaded' : 'Click to upload resume (PDF, DOC, TXT)'}
                  </span>
                </div>
                <input type="file" className="hidden" onChange={handleUpload} accept=".pdf,.doc,.docx,.txt" />
              </label>
              {analyzingResume && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded flex items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                  <span className="text-sm text-blue-800">Analyzing resume with AI...</span>
                </div>
              )}
              {detectedSkills.length > 0 && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded">
                  <p className="text-sm font-bold text-green-800 mb-2">✓ Detected {detectedSkills.length} skills</p>
                  <div className="flex flex-wrap gap-2">
                    {detectedSkills.map((s: any) => (
                      <span key={s.skill} className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                        {s.skill} ({s.confidence}%)
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {currentStep === 'skills' && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-2xl font-bold mb-4">What Are Your Skills?</h2>
                <p className="text-sm text-gray-600 mb-4">Select at least 3 skills (or upload resume above)</p>
                {Object.entries(skills).map(([cat, list]: [string, string[]]) => (
                  <div key={cat} className="mb-4">
                    <h3 className="font-bold text-sm text-gray-700 mb-2">{cat}</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {list.map((skill: string) => (
                        <button
                          key={skill}
                          onClick={() => setSelectedSkills((prev: string[]) => 
                            prev.includes(skill) ? prev.filter((s: string) => s !== skill) : [...prev, skill]
                          )}
                          className={`p-2 rounded border-2 text-sm ${
                            selectedSkills.includes(skill) 
                              ? 'border-blue-500 bg-blue-50 font-bold' 
                              : 'border-gray-200'
                          }`}
                        >
                          {selectedSkills.includes(skill) ? <CheckCircle2 className="inline w-4 h-4 mr-1" /> : <Circle className="inline w-4 h-4 mr-1" />}
                          {skill}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <button 
                  onClick={() => setCurrentStep('interests')} 
                  disabled={!canProceed()}
                  className={`w-full py-3 rounded-lg ${canProceed() ? 'bg-blue-600 text-white' : 'bg-gray-300 cursor-not-allowed'}`}
                >
                  Next: Interests
                </button>
              </div>
            )}

            {currentStep === 'interests' && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-2xl font-bold mb-4">What Interests You?</h2>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {interests.map((i: any) => {
                    const rank = interestRankings[i];
                    return (
                      <button key={i} onClick={() => setSelectedInterests(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i])} className={`p-3 rounded border-2 relative ${selectedInterests.includes(i) ? 'border-purple-500 bg-purple-50' : 'border-gray-200'}`}>
                        {rank && <div className="absolute -top-2 -right-2 bg-purple-600 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold">{rank}</div>}
                        <span className={`text-sm ${rank ? 'font-bold' : ''}`}>{i}</span>
                      </button>
                    );
                  })}
                </div>
                {selectedInterests.length >= 2 && (
                  <div className="p-4 bg-purple-50 border-2 border-purple-400 rounded-lg mb-4">
                    <p className="text-sm font-bold text-purple-900 mb-2">⚠️ RANK YOUR TOP 3 (5x weight for #1!)</p>
                    {selectedInterests.map((i: any) => (
                      <div key={i} className={`flex gap-2 mb-2 p-2 rounded ${interestRankings[i] ? 'bg-purple-100 border border-purple-500' : 'bg-white'}`}>
                        <select value={interestRankings[i] || ''} onChange={(e) => setInterestRankings({...interestRankings, [i]: parseInt(e.target.value) || null})} className="px-2 py-1 border rounded text-sm">
                          <option value="">Unranked (1x)</option>
                          <option value="1">🥇 #1 (5x)</option>
                          <option value="2">🥈 #2 (3x)</option>
                          <option value="3">🥉 #3 (2x)</option>
                        </select>
                        <span className="text-sm flex-1">{i}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-3">
                  <button onClick={() => setCurrentStep('skills')} className="flex-1 py-3 bg-gray-100 rounded-lg">Back</button>
                  <button onClick={() => setCurrentStep('values')} disabled={!canProceed()} className={`flex-1 py-3 rounded-lg ${canProceed() ? 'bg-blue-600 text-white' : 'bg-gray-300 cursor-not-allowed'}`}>
                    Next: Values
                  </button>
                </div>
              </div>
            )}

            {currentStep === 'values' && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-2xl font-bold mb-4">What Do You Value?</h2>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {values.map((v: any) => {
                    const rank = valueRankings[v];
                    return (
                      <button key={v} onClick={() => setSelectedValues(prev => prev.includes(v) ? prev.filter(x => x !== v) : [...prev, v])} className={`p-3 rounded border-2 relative ${selectedValues.includes(v) ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
                        {rank && <div className="absolute -top-2 -right-2 bg-green-600 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold">{rank}</div>}
                        <span className={`text-sm ${rank ? 'font-bold' : ''}`}>{v}</span>
                      </button>
                    );
                  })}
                </div>
                {selectedValues.length >= 2 && (
                  <div className="p-4 bg-green-50 border-2 border-green-400 rounded-lg mb-4">
                    <p className="text-sm font-bold text-green-900 mb-2">⚠️ RANK YOUR TOP 3 (5x weight for #1!)</p>
                    {selectedValues.map((v: any) => (
                      <div key={v} className={`flex gap-2 mb-2 p-2 rounded ${valueRankings[v] ? 'bg-green-100 border border-green-500' : 'bg-white'}`}>
                        <select value={valueRankings[v] || ''} onChange={(e) => setValueRankings({...valueRankings, [v]: parseInt(e.target.value) || null})} className="px-2 py-1 border rounded text-sm">
                          <option value="">Unranked (1x)</option>
                          <option value="1">🥇 #1 (5x)</option>
                          <option value="2">🥈 #2 (3x)</option>
                          <option value="3">🥉 #3 (2x)</option>
                        </select>
                        <span className="text-sm flex-1">{v}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-3">
                  <button onClick={() => setCurrentStep('interests')} className="flex-1 py-3 bg-gray-100 rounded-lg">Back</button>
                  <button onClick={() => setShowResults(true)} disabled={!canProceed()} className={`flex-1 py-3 rounded-lg ${canProceed() ? 'bg-blue-600 text-white' : 'bg-gray-300 cursor-not-allowed'}`}>
                    Show Matches
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {showResults && (
          <>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <AlertCircle className="inline w-5 h-5 text-blue-600 mr-2" />
              <span className="text-sm"><strong>Weighted Matching:</strong> Skills use resume confidence. Rankings: #1=5x, #2=3x, #3=2x</span>
            </div>
            <div className="grid gap-6">
              {getMatches().map((c, i) => (
                <div key={i} className="bg-white rounded-lg shadow-md p-6 relative">
                  {c.hidden && <div className="absolute top-4 right-4 bg-purple-100 text-purple-700 text-xs font-bold px-2 py-1 rounded">✨ Hidden Gem</div>}
                  {c.onetEnriched && <div className="absolute top-4 right-24 bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">✓ O*NET</div>}
                  {c.onetData?.brightOutlook && <div className="absolute top-4 left-4 bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-1 rounded">🌟 Bright Outlook</div>}
                  
                  <h3 className="text-xl font-bold mb-2">{c.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{c.desc}</p>
                  
                  <div className="flex gap-4 mb-4">
                    <div><span className="text-xs text-gray-600">Skills</span><div className="font-bold text-blue-600">{c.sm}</div></div>
                    <div><span className="text-xs text-gray-600">Score</span><div className="font-bold text-green-600">{c.score}</div></div>
                    <div><span className="text-xs text-gray-600">Growth</span><div className="font-bold text-purple-600">+{c.growth}%</div></div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2"><DollarSign className="w-4 h-4 text-green-600" /><span>{c.salary} ({c.range})</span></div>
                    <div className="flex items-center gap-2"><Award className="w-4 h-4 text-purple-600" /><span>{c.edu} · {c.time}</span></div>
                    {c.remote && <div className="flex items-center gap-2"><Target className="w-4 h-4 text-blue-600" /><span>Remote-friendly</span></div>}
                    {c.onetCode && (
                      <div className="flex items-center gap-2">
                        <ExternalLink className="w-4 h-4 text-gray-600" />
                        <a href={`https://www.onetonline.org/link/summary/${c.onetCode}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs">
                          View on O*NET OnLine
                        </a>
                      </div>
                    )}
                  </div>

                  {/* O*NET Enhanced Data */}
                  {c.onetData && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                      <p className="text-xs font-bold text-green-800 mb-2">📊 O*NET Enhanced Data</p>
                      {c.onetData.tasks && c.onetData.tasks.length > 0 && (
                        <div className="mb-2">
                          <p className="text-xs font-semibold text-gray-700">Key Tasks:</p>
                          <ul className="text-xs text-gray-600 list-disc list-inside">
                            {c.onetData.tasks.slice(0, 3).map((task: any, idx: number) => (
                              <li key={idx}>{task}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {c.onetData.technology && c.onetData.technology.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-gray-700">Technologies Used:</p>
                          <p className="text-xs text-gray-600">{c.onetData.technology.slice(0, 5).join(', ')}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {c.skills.filter((s: any) => !selectedSkills.includes(s)).length > 0 && (
                    <div className="mt-4">
                      <button onClick={() => setExpandedCareer(expandedCareer === i ? null : i)} className="w-full text-left p-3 bg-amber-50 border border-amber-200 rounded hover:bg-amber-100">
                        <span className="text-xs font-bold text-amber-800">{c.skills.filter((s: any) => !selectedSkills.includes(s)).length} Skills to Develop {expandedCareer === i ? '▼' : '▶'}</span>
                      </button>
                      {expandedCareer === i && (
                        <div className="mt-2 p-3 border border-amber-200 rounded text-sm">
                          {c.skills.filter((s: any) => !selectedSkills.includes(s)).map((s: any) => (
                            <div key={s} className="mb-2"><strong>{s}</strong></div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm">
                    <div className="font-bold text-blue-800 mb-1">💼 From: {c.from.join(', ')}</div>
                    <div className="text-blue-600">⏱️ Timeline: {c.time}</div>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => { setShowResults(false); setCurrentStep('skills'); }} className="w-full mt-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Start Over
            </button>
          </>
        )}
      </div>
    </div>
  );
}