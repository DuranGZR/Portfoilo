'use client'
import { useEffect, useRef } from 'react'
import { Terminal } from 'xterm'
import { WebLinksAddon } from 'xterm-addon-web-links'
import 'xterm/css/xterm.css'
import { executeCommand } from './commands'
import { X } from 'lucide-react'

interface TerminalEmulatorProps {
  onClose: () => void
}

const TerminalEmulator = ({ onClose }: TerminalEmulatorProps) => {
  const terminalRef = useRef<HTMLDivElement>(null)
  const termRef = useRef<Terminal | null>(null)

  useEffect(() => {
    if (!terminalRef.current) return

    const term = new Terminal({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'Menlo, Monaco, "Courier New", monospace',
      theme: {
        background: '#0E0E0E',
        foreground: '#CDCDCD',
        cursor: '#CDCDCD',
        selectionBackground: '#63636380',
        black: '#0E0E0E',
        red: '#CDCDCD',
        green: '#CDCDCD',
        yellow: '#CDCDCD',
        blue: '#636363',
        magenta: '#636363',
        cyan: '#CDCDCD',
        white: '#CDCDCD',
        brightBlack: '#636363',
        brightRed: '#CDCDCD',
        brightGreen: '#CDCDCD',
        brightYellow: '#CDCDCD',
        brightBlue: '#CDCDCD',
        brightMagenta: '#CDCDCD',
        brightCyan: '#CDCDCD',
        brightWhite: '#CDCDCD'
      },
      cols: 100,
      rows: 28
    })

    termRef.current = term
    term.loadAddon(new WebLinksAddon())

    // Wait for DOM to be fully ready before opening terminal
    const timeoutId = setTimeout(() => {
      if (!terminalRef.current) return

      term.open(terminalRef.current)

      // Welcome banner
      term.writeln('\x1b[1;36m╔══════════════════════════════════════════════════════╗\x1b[0m')
      term.writeln('\x1b[1;36m║     🚀 DURAN.AI SECURE TERMINAL v2.0 🚀            ║\x1b[0m')
      term.writeln('\x1b[1;36m╚══════════════════════════════════════════════════════╝\x1b[0m')
      term.writeln('')
      term.writeln('\x1b[33m⚠️  WARNING: Authorized access only.\x1b[0m')
      term.writeln('\x1b[32m✓  Authentication bypassed via Konami sequence.\x1b[0m')
      term.writeln('\x1b[35m🎮 Achievement Unlocked: Konami Master!\x1b[0m')
      term.writeln('')
      term.writeln('\x1b[2mType \x1b[1;33mhelp\x1b[0m\x1b[2m for available commands.\x1b[0m')
      term.writeln('\x1b[2mPress \x1b[1mESC\x1b[0m\x1b[2m to close terminal.\x1b[0m')
      term.writeln('')

      let currentLine = ''
      let cursorPosition = 0
      const commandHistory: string[] = []
      let historyIndex = -1

      const prompt = () => {
        term.write('\r\n\x1b[32mduran@ai\x1b[0m:\x1b[34m~\x1b[0m$ ')
      }

      prompt()

      // Command handler
      term.onKey(({ key, domEvent }) => {
        const ev = domEvent
        const printable = !ev.altKey && !ev.ctrlKey && !ev.metaKey

        // ESC key
        if (ev.keyCode === 27) {
          onClose()
          return
        }

        // Enter key
        if (ev.keyCode === 13) {
          term.write('\r\n')
          if (currentLine.trim()) {
            commandHistory.push(currentLine.trim())
            historyIndex = commandHistory.length

            const output = executeCommand(currentLine.trim())

            if (output === '\x1b[2J\x1b[3J\x1b[H') {
              term.clear()
            } else {
              term.write(output)
            }
          }
          currentLine = ''
          cursorPosition = 0
          prompt()
        }
        // Backspace
        else if (ev.keyCode === 8) {
          if (cursorPosition > 0) {
            currentLine = currentLine.slice(0, cursorPosition - 1) + currentLine.slice(cursorPosition)
            cursorPosition--
            term.write('\b \b')
            if (cursorPosition < currentLine.length) {
              term.write(currentLine.slice(cursorPosition) + ' ')
              for (let i = 0; i <= currentLine.length - cursorPosition; i++) {
                term.write('\b')
              }
            }
          }
        }
        // Up arrow - previous command
        else if (ev.keyCode === 38) {
          if (commandHistory.length > 0 && historyIndex > 0) {
            historyIndex--
            // Clear current line
            term.write('\r\x1b[K')
            term.write('\x1b[32mduran@ai\x1b[0m:\x1b[34m~\x1b[0m$ ')
            currentLine = commandHistory[historyIndex]
            cursorPosition = currentLine.length
            term.write(currentLine)
          }
        }
        // Down arrow - next command
        else if (ev.keyCode === 40) {
          if (historyIndex < commandHistory.length - 1) {
            historyIndex++
            term.write('\r\x1b[K')
            term.write('\x1b[32mduran@ai\x1b[0m:\x1b[34m~\x1b[0m$ ')
            currentLine = commandHistory[historyIndex]
            cursorPosition = currentLine.length
            term.write(currentLine)
          } else {
            historyIndex = commandHistory.length
            term.write('\r\x1b[K')
            term.write('\x1b[32mduran@ai\x1b[0m:\x1b[34m~\x1b[0m$ ')
            currentLine = ''
            cursorPosition = 0
          }
        }
        // Tab - autocomplete (basic)
        else if (ev.keyCode === 9) {
          ev.preventDefault()
          const commands = ['help', 'ls', 'cat', 'whoami', 'date', 'secrets', 'matrix', 'coffee', 'skills', 'joke', 'quote', 'clear', 'history', 'stats']
          const matches = commands.filter(cmd => cmd.startsWith(currentLine))
          if (matches.length === 1) {
            const remaining = matches[0].slice(currentLine.length)
            currentLine += remaining
            cursorPosition += remaining.length
            term.write(remaining)
          }
        }
        // Printable characters
        else if (printable) {
          currentLine = currentLine.slice(0, cursorPosition) + key + currentLine.slice(cursorPosition)
          cursorPosition++
          term.write(key)
          if (cursorPosition < currentLine.length) {
            term.write(currentLine.slice(cursorPosition))
            for (let i = 0; i < currentLine.length - cursorPosition; i++) {
              term.write('\b')
            }
          }
        }
      })
    }, 50)

    return () => {
      clearTimeout(timeoutId)
      term.dispose()
    }
  }, [onClose])

  // Handle ESC key globally
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[9999] bg-[#0E0E0E]/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-5xl h-[700px] bg-[#0E0E0E] rounded-xl overflow-hidden shadow-2xl border border-[#636363]/45 flex flex-col animate-in slide-in-from-bottom-4 duration-500">
        {/* Terminal header */}
        <div className="bg-[#232323] px-4 py-3 flex items-center justify-between border-b border-[#636363]/35">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="w-3 h-3 rounded-full bg-[#CDCDCD] hover:bg-[#636363] transition-colors"
              aria-label="Close terminal"
            />
            <div className="w-3 h-3 rounded-full bg-[#636363]" />
            <div className="w-3 h-3 rounded-full bg-[#636363]/55" />
          </div>
          <div className="text-sm text-[#CDCDCD]/75 font-mono">terminal — duran@ai:~</div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-[#636363]/20 rounded transition-colors"
            aria-label="Close"
          >
            <X size={18} className="text-[#CDCDCD]/75" />
          </button>
        </div>

        {/* Terminal body */}
        <div ref={terminalRef} className="flex-1 p-4 overflow-hidden" />

        {/* Terminal footer hint */}
        <div className="bg-[#232323]/70 px-4 py-2 border-t border-[#636363]/30">
          <p className="text-xs text-[#636363] font-mono text-center">
            💡 Try: <span className="text-[#CDCDCD]">help</span>, <span className="text-[#CDCDCD]">ls</span>, <span className="text-[#CDCDCD]">secrets</span> | Press <span className="text-[#CDCDCD]">ESC</span> to close
          </p>
        </div>
      </div>
    </div>
  )
}

export default TerminalEmulator
