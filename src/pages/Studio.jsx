import { useState, useEffect, useRef } from 'react';
import OpenAI from 'openai';
import '../index.css';

const openaiClient = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true
});

const LANGUAGES = ['Urdu (Roman)', 'English'];
const MOODS = ['Romantic', 'Sad / Heartbreak', 'Sufi / Spiritual', 'Motivational'];
const STYLES = ['Ghazal', 'Modern Song', 'Rap / Hip Hop', 'Free Verse'];
const TOPICS = ['Love (Ishq)', 'Heartbreak (Dard)', 'Dreams (Khwaab)', 'Life (Zindagi)'];

// Emoji mapping for categories
const MOOD_ICONS = { 'Romantic': '❤️', 'Sad / Heartbreak': '💔', 'Sufi / Spiritual': '🌙', 'Motivational': '🔥' };
const STYLE_ICONS = { 'Ghazal': '🪔', 'Modern Song': '🎵', 'Rap / Hip Hop': '🎤', 'Free Verse': '✍️' };
const TOPIC_ICONS = { 'Love (Ishq)': '🌹', 'Heartbreak (Dard)': '🥀', 'Dreams (Khwaab)': '⭐', 'Life (Zindagi)': '🌊' };
const LANG_ICONS = { 'Urdu (Roman)': '🇵🇰', 'English': '🇬🇧' };

// Reusable Custom Dropdown Component
function CustomDropdown({ label, options, value, onChange, icons, activeDropdown, dropdownKey, setActiveDropdown }) {
  const isOpen = activeDropdown === dropdownKey;
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        if (isOpen) setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen, setActiveDropdown]);

  return (
    <div className="custom-dropdown-wrapper" ref={dropdownRef}>
      <div className="section-label">{label}</div>
      <div
        className={`dropdown-header ${isOpen ? 'open' : ''}`}
        onClick={() => setActiveDropdown(isOpen ? null : dropdownKey)}
      >
        <span className="dropdown-selected">
          {icons && icons[value] && <span className="dropdown-icon">{icons[value]}</span>}
          {value}
        </span>
        <span className={`dropdown-chevron ${isOpen ? 'rotated' : ''}`}>▾</span>
      </div>

      {isOpen && (
        <div className="dropdown-list">
          {options.map(opt => (
            <div
              key={opt}
              className={`dropdown-item ${value === opt ? 'active' : ''}`}
              onClick={() => {
                onChange(opt);
                setActiveDropdown(null);
              }}
            >
              {icons && icons[opt] && <span className="dropdown-icon">{icons[opt]}</span>}
              {opt}
              {value === opt && <span className="dropdown-check">✓</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Studio() {
  const [appInitializing, setAppInitializing] = useState(true);
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [mood, setMood] = useState(MOODS[0]);
  const [style, setStyle] = useState(STYLES[0]);
  const [topic, setTopic] = useState(TOPICS[0]);
  const [activeDropdown, setActiveDropdown] = useState(null);

  const [lyrics, setLyrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refining, setRefining] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  useEffect(() => {
    const timer = setTimeout(() => setAppInitializing(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  const generateLyrics = async () => {
    setLoading(true);
    setLyrics(null);
    setActiveDropdown(null);
    try {
      const systemPrompt = `You are a world-class songwriter, poet, and lyricist.
Your task is to write a full 2-minute length song based on the user's provided Mood, Style, Topic, and Language.

Critical Requirements:
1. length: Generate a FULL length song (approx 2 minutes of singing). This typically means a structure of at least 3-4 Verses, a Pre-Chorus, a repeatable Chorus, a Bridge, and an Outro. NEVER output just one or two verses.
2. language: The lyrics MUST be perfectly matched to the user's requested Language (${language}).
3. poetry: Ensure strong, poetic imagery, deep meaning, and random, distinct verses. Over-index on metaphors based on the topic.
4. rhythm: Maintain a very consistent, rhythmic syllable count and a strictly predictable rhyme scheme (like AABB or ABAB) for flow.
5. format: Output MUST be perfectly valid JSON matching this exact structure:
{
  "sections": [
     {"type": "Verse 1", "text": "..." },
     {"type": "Pre-Chorus", "text": "..." },
     {"type": "Chorus", "text": "..." },
     {"type": "Verse 2", "text": "..." },
     {"type": "Chorus", "text": "..." },
     {"type": "Bridge", "text": "..." },
     {"type": "Outro", "text": "..." }
  ],
  "note": "A short, poetic description of the song's meaning."
}
NO formatting blocks, NO markdown like \`\`\`json, JUST pure JSON string output.`;

      const userPrompt = `Language: ${language}\nMood: ${mood}\nStyle: ${style}\nTopic: ${topic}\nPlease write the full length song now.`;

      const response = await openaiClient.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        response_format: { type: 'json_object' }
      });

      const content = response.choices[0].message.content;
      setLyrics(JSON.parse(content));
    } catch (error) {
      console.error('Failed to generate lyrics', error);
      alert('Failed to generate lyrics. Please check your API key.');
    } finally {
      setLoading(false);
    }
  };

  const refineLyrics = async (action) => {
    if (!lyrics || !lyrics.sections) return;
    setRefining(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const updated = lyrics.sections.map(sec => ({
        ...sec,
        text: sec.text + `\n(Refined for: ${action})`
      }));
      setLyrics({ ...lyrics, sections: updated });
    } catch (error) {
      console.error('Failed to refine lyrics', error);
    } finally {
      setRefining(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioURL(URL.createObjectURL(blob));
        stream.getTracks().forEach(t => t.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setAudioURL(null);
    } catch (err) {
      alert('Microphone access is required to record vocals.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  if (appInitializing) {
    return (
      <div className="startup-overlay">
        <div className="startup-content">
          <div className="startup-spinner"></div>
          <h2 className="startup-title">Alfaaz AI is bringing your studio online...</h2>
          <p className="startup-tagline">Preparing the lyrical canvas...</p>
        </div>
      </div>
    );
  }

  const dropdownProps = { activeDropdown, setActiveDropdown };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1 className="title">Alfaaz<span className="title-accent">AI</span></h1>
          <p className="subtitle">The Poetic Generation Engine</p>
        </div>

        <div className="sidebar-content">
          <CustomDropdown
            label="Language" options={LANGUAGES} value={language}
            onChange={setLanguage} icons={LANG_ICONS}
            dropdownKey="language" {...dropdownProps}
          />
          <CustomDropdown
            label="Mood" options={MOODS} value={mood}
            onChange={setMood} icons={MOOD_ICONS}
            dropdownKey="mood" {...dropdownProps}
          />
          <CustomDropdown
            label="Style" options={STYLES} value={style}
            onChange={setStyle} icons={STYLE_ICONS}
            dropdownKey="style" {...dropdownProps}
          />
          <CustomDropdown
            label="Topic" options={TOPICS} value={topic}
            onChange={setTopic} icons={TOPIC_ICONS}
            dropdownKey="topic" {...dropdownProps}
          />
        </div>

        <div className="btn-generate-wrapper">
          <button
            className={`btn btn-generate ${loading ? 'loading' : ''}`}
            onClick={generateLyrics}
            disabled={loading || refining}
          >
            {loading ? <><div className="spinner"></div> Generating...</> : '✨ Compose Lyrics'}
          </button>
        </div>
      </aside>

      <main className="canvas">
        {!lyrics && !loading && (
          <div className="empty-state">
            <div className="empty-icon">🎼</div>
            <h2>The Stage is Set</h2>
            <p className="text-muted">Select your vibe on the left and hit Compose to write your next hit.</p>
          </div>
        )}

        {loading && !lyrics && (
          <div className="empty-state">
            <div className="startup-spinner" style={{ margin: '0 auto 2rem' }}></div>
            <h2>Channeling pure poetry...</h2>
            <p className="text-muted">Connecting deep neural metaphors.</p>
          </div>
        )}

        {lyrics && lyrics.sections && (
          <div className="output-container">
            <div className="song-header">
              <div className="song-title-wrapper">
                <span className="song-badge">{mood} · {style} · {language}</span>
              </div>
              <p className="text-muted" style={{ fontStyle: 'italic', fontSize: '1.1rem', marginTop: '1rem' }}>
                "{lyrics.note || `${topic} Anthem`}"
              </p>
            </div>

            {lyrics.sections.map((section, idx) => (
              <div key={idx} className="lyrics-section">
                <h3>{section.type}</h3>
                <div className="lyrics-text">{section.text}</div>
              </div>
            ))}

            <div className="actions-bar">
              <button
                className="btn btn-secondary"
                onClick={() => refineLyrics('Make it More Poetic')}
                disabled={loading || refining || isRecording}
              >
                {refining ? 'Refining...' : 'Poetic 🌹'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => refineLyrics('Make it More Sad')}
                disabled={loading || refining || isRecording}
              >
                {refining ? 'Refining...' : 'Sadder 💧'}
              </button>
              <button
                className={`btn btn-secondary ${isRecording ? 'btn-recording' : ''}`}
                onClick={isRecording ? stopRecording : startRecording}
                disabled={loading || refining}
              >
                {isRecording ? '🛑 Stop' : '🎙️ Record'}
              </button>
            </div>

            {audioURL && (
              <div className="audio-widget">
                <p className="text-muted" style={{ fontSize: '0.8rem', letterSpacing: '2px', textTransform: 'uppercase' }}>
                  Your Masterpiece
                </p>
                <audio controls src={audioURL}></audio>
                <a href={audioURL} download="alfaaz-vocals.webm" className="btn btn-secondary" style={{ textDecoration: 'none', width: '100%' }}>
                  💾 Download Recording
                </a>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default Studio;
