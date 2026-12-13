import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { TerminalSquare, X } from 'lucide-react'
import { profile, stack, stackScope } from '../config/portfolio'
import { projects } from '../config/projects'

const commands = {
  help: 'Comandos disponibles: help, about, skills, projects, contact, cv, clear.\ncv: descarga el CV de Desarrollador de Software Full Stack.',
  cv: <a className="project-link" href={profile.links.cv} download>Descargar CV</a>,
  about: [profile.name, profile.title, profile.location, ...profile.about.slice(1)].join('\n\n'),
  skills: stackScope + '\n' + stack.map(({ title, items }) => title + ': ' + items.join(', ')).join('\n'),
  projects: projects.map(({ name, status, url }) => name + ' · ' + status + (url ? ' · ' + url : '')).join('\n'),
  contact: Object.entries(profile.links).map(([channel, value]) => channel + ': ' + value).join('\n') + '\n' + profile.location,
}

export function Terminal({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)
  const [history, setHistory] = useState<{ input: string; result: ReactNode }[]>([])

  useEffect(() => {
    const dialog = dialogRef.current
    const trigger = document.activeElement
    dialog?.showModal()
    dialog?.querySelector('input')?.focus()
    return () => {
      dialog?.close()
      if (trigger instanceof HTMLElement) trigger.focus()
    }
  }, [])

  useEffect(() => {
    const output = outputRef.current
    if (output) output.scrollTop = output.scrollHeight
  }, [history])

  function run(input: string) {
    const command = input.trim().toLowerCase()
    if (!command) return
    if (command === 'clear') {
      setHistory([])
      return
    }
    const result = Object.hasOwn(commands, command)
      ? commands[command as keyof typeof commands]
      : 'Comando desconocido. Escribí help.'
    setHistory((entries) => [...entries, { input, result }])
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const input = new FormData(form).get('command')
    if (typeof input === 'string') run(input)
    form.reset()
  }

  return (
    <dialog ref={dialogRef} className="terminal-dialog" aria-labelledby="terminal-title" onCancel={(event) => { event.preventDefault(); onClose() }}>
      <div className="terminal-header">
        <h2 id="terminal-title"><TerminalSquare size={20} /> Terminal</h2>
        <button className="icon-button" type="button" onClick={onClose} aria-label="Cerrar terminal"><X size={21} /></button>
      </div>
      <div className="terminal-output" ref={outputRef} role="log" aria-label="Salida de la terminal">
        <p>Escribí <strong>help</strong> o elegí un comando.</p>
        {history.map(({ input, result }, index) => <div key={index}><p className="terminal-command">$ {input}</p><p>{result}</p></div>)}
      </div>
      <form className="terminal-form" onSubmit={submit}>
        <span aria-hidden="true">$</span>
        <input name="command" aria-label="Comando" autoComplete="off" autoCapitalize="none" spellCheck={false} autoFocus placeholder="help" />
        <button type="submit">Ejecutar</button>
      </form>
      <div className="terminal-shortcuts" role="group" aria-label="Comandos rápidos">
        {Object.keys(commands).map((name) => <button key={name} type="button" onClick={() => run(name)}>{name}</button>)}
      </div>
    </dialog>
  )
}



