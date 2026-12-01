import { recordLabel } from '../lib/utils'

export type Turn = { speaker: string; text: string; intent?: string }

export function parseTranscript(transcript: string): Turn[] {
  const turns: Turn[] = []
  for (const line of transcript.split(/\r?\n/)) {
    const match = /^(Agent|Caller):\s?(.*)$/.exec(line)
    if (match) turns.push({ speaker: match[1], text: match[2] })
    else if (turns.length) turns[turns.length - 1].text += `\n${line}`
    else if (line.trim()) turns.push({ speaker: '', text: line })
  }
  return turns
}

function TurnText({ speaker, text }: Turn) {
  // The API embeds source filenames in the receptionist’s reply.
  const citation = speaker === 'Agent' ? /\(Source: [\w.-]+\.md(?:, [\w.-]+\.md)*\)/.exec(text) : null
  if (!citation) return <p className="reading">{text}</p>

  return (
    <p className="reading">
      {text.slice(0, citation.index)}
      <span className="citation">{citation[0]}</span>
      {text.slice(citation.index + citation[0].length)}
    </p>
  )
}

export function Transcript({ turns }: { turns: Turn[] }) {
  return (
    <ol className="transcript">
      {turns.map(({ speaker, text, intent }, index) => (
        <li key={index} className={`transcript-turn${speaker === 'Caller' ? ' caller-turn' : ''}`}>
          <strong className="speaker">{speaker === 'Agent' ? 'Receptionist' : speaker}</strong>
          <div>
            {intent && <div className="muted transcript-intent">{recordLabel(intent)}</div>}
            <TurnText speaker={speaker} text={text} />
          </div>
        </li>
      ))}
    </ol>
  )
}
