document.addEventListener('DOMContentLoaded', () => {
    // --- Theme Toggle ---
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    let currentTheme = 'green';

    const updateTheme = (theme) => {
        if (theme === 'orange') {
            body.setAttribute('data-theme', 'orange');
            if (themeToggle) themeToggle.textContent = 'Theme: Prusa Orange';
            currentTheme = 'orange';
        } else {
            body.removeAttribute('data-theme');
            if (themeToggle) themeToggle.textContent = 'Theme: PCB Green';
            currentTheme = 'green';
        }
    };

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            updateTheme(currentTheme === 'green' ? 'orange' : 'green');
        });
    }

    // --- Virtual File System ---
    const vfs = {
        '~': {
            type: 'dir',
            children: {
                'projects': {
                    type: 'dir',
                    children: {
                        'CAN_Bus_Controller.txt': { type: 'file', content: 'Project: ZdeHavCANdesignTCHG\nSpecs: 4-layer PCB, STM32G0B1CBT6, TMC2209.\nStatus: Prototype tested.' },
                        'CoreXY_Printer.txt': { type: 'file', content: 'Project: Custom CoreXY\nFeatures: 9-zone heated bed, 90x90mm segments.\nFirmware: Klipper.' }
                    }
                },
                'bin': {
                    type: 'dir',
                    children: {
                        'klipper_scan': { type: 'file', content: '# Binary file (simulated)' },
                        'overclock_tool': { type: 'file', content: '# Binary file (simulated)' }
                    }
                },
                'skills.md': { type: 'file', content: '# Skills\n- KiCad PCB Design\n- STM32 (C/C++)\n- Klipper Firmware\n- 3D Printer Diagnostics' },
                'readme.txt': { type: 'file', content: 'Welcome to ZdeHav OS Terminal.\nThis is a simulated Debian environment.\nFeel free to explore the projects folder!' }
            }
        }
    };

    let cwd = ['~'];

    function getDir(pathArray) {
        let current = vfs;
        for (const dir of pathArray) {
            if (current[dir] && current[dir].type === 'dir') {
                current = current[dir].children;
            } else {
                return null;
            }
        }
        return current;
    }

    // --- Terminal Simulator ---
    const terminalInput = document.getElementById('terminalInput');
    const terminalHistory = document.getElementById('terminalHistory');
    const terminalBody = document.getElementById('terminalBody');
    const inputLine = terminalInput ? terminalInput.parentElement : null;
    
    let activeProcess = null;

    const commands = {
        'help': () => `Main commands: ls, cd, cat, nano, pwd, help, clear, theme, rick, sudo su
New: mkdir, rm, touch, cp, mv, ping, apt, git, neofetch, htop, top, free, df, du, uname, curl, wget, python, gcc
Try: TAB to autocomplete, Ctrl+C to stop.`,
        
        'ls': (args) => {
            const dir = getDir(cwd);
            return Object.keys(dir).map(name => {
                const item = dir[name];
                return item.type === 'dir' ? `${name}/` : name;
            }).join('  ');
        },

        'cd': (args) => {
            if (!args[0] || args[0] === '~') { cwd = ['~']; updatePrompt(); return ''; }
            if (args[0] === '..') { if (cwd.length > 1) cwd.pop(); updatePrompt(); return ''; }
            const dir = getDir(cwd);
            if (dir[args[0]] && dir[args[0]].type === 'dir') {
                cwd.push(args[0]);
                updatePrompt();
                return '';
            }
            return `cd: no such directory: ${args[0]}`;
        },

        'cat': (args) => {
            if (!args[0]) return 'Usage: cat [filename]';
            const dir = getDir(cwd);
            if (dir[args[0]] && dir[args[0]].type === 'file') return dir[args[0]].content;
            return `cat: ${args[0]}: No such file`;
        },

        'nano': (args) => {
            if (!args[0]) return 'Usage: nano [filename]';
            const dir = getDir(cwd);
            if (dir[args[0]] && dir[args[0]].type === 'file') {
                startLiveProcess(() => `GNU nano 5.4           ${args[0]}\n\n${dir[args[0]].content}\n\n\n\n\n[ Editing disabled in simulation ]\n^X Exit      ^O Write Out`);
                return null;
            }
            return `nano: ${args[0]}: No such file`;
        },

        'mkdir': (args) => {
            if (!args[0]) return 'Usage: mkdir [dirname]';
            const dir = getDir(cwd);
            if (dir[args[0]]) return `mkdir: cannot create directory '${args[0]}': File exists`;
            dir[args[0]] = { type: 'dir', children: {} };
            return '';
        },

        'touch': (args) => {
            if (!args[0]) return 'Usage: touch [filename]';
            const dir = getDir(cwd);
            if (dir[args[0]]) return '';
            dir[args[0]] = { type: 'file', content: '' };
            return '';
        },

        'rm': (args) => {
            if (!args[0]) return 'Usage: rm [filename]';
            const dir = getDir(cwd);
            if (dir[args[0]]) {
                delete dir[args[0]];
                return '';
            }
            return `rm: cannot remove '${args[0]}': No such file or directory`;
        },

        'pwd': () => '/' + cwd.join('/'),
        'whoami': () => `zdehav`,
        'date': () => new Date().toString(),
        'clear': () => { if (terminalHistory) terminalHistory.innerHTML = ''; return ''; },

        'neofetch': () => `            .-/+oossssoo+/-.               zdehav@izhome
        .:+ssssssssssssssssss+:.           --------------
      -+ssssssssssssssssssyyssss+-         OS: ZdeHav OS (Debian based)
    .ossssssssssssssssssdMMMNysssso.       Kernel: 5.10.0-klipper-v1
   /ssssssssssshdmmNNmmyNMMMMhssssss/      Uptime: 42 days, 13 hours
  +ssssssssshmydMMMMMMMNddddyssssssss+     Packages: 404 (dpkg)
 /ssssssssssdMMMMMMMMMMdssssssssssssss/    Shell: bash 5.1
.ssssssssssshdMMMMMMMMMMdssssssssssssss.   Resolution: 1920x1080
+sssssssssssssdMMMMMMMMMMdsssssssssssss+   Terminal: CAN Bus Terminal
/ssssssssssssssshdMMMMMMMMmdsssssssssss/   CPU: STM32G0B1CBT6 (1) @ 64MHz
.sssssssssssssssssssdMMMMMMNyssssssssss.   Memory: 128KB / 512KB`,

        'htop': () => { startLiveProcess(renderHtop); return null; },
        'top': () => { startLiveProcess(renderHtop); return null; },
        
        'free': () => `              total        used        free      shared  buff/cache   available
Mem:          524288      131072      393216        4096      131072      393216
Swap:              0           0           0`,

        'df': () => `Filesystem     1K-blocks      Used Available Use% Mounted on
/dev/sda1       20971520   4194304  16777216  20% /
tmpfs             262144         0    262144   0% /dev/shm`,

        'uname': (args) => args[0] === '-a' ? "Linux izhome 5.10.0-klipper-v1 #1 SMP PREEMPT Wed May 4 20:26:00 UTC 2026 x86_64 GNU/Linux" : "Linux",

        'ping': (args) => {
            if (!args[0]) return 'Usage: ping [host]';
            let count = 0;
            activeProcess = setInterval(() => {
                addLine(`64 bytes from ${args[0]}: icmp_seq=${count++} ttl=64 time=${(Math.random() * 10 + 20).toFixed(2)} ms`);
                if (count >= 10) stopProcess();
            }, 1000);
            return `PING ${args[0]} (${args[0]}) 56(84) bytes of data.`;
        },

        'curl': (args) => {
            if (!args[0]) return 'Usage: curl [url]';
            startLiveProcess(() => `Connecting to ${args[0]}...\nHTTP/1.1 200 OK\nContent-Type: text/html\n\n[ Simulation Data Response ]`);
            setTimeout(stopProcess, 1500);
            return null;
        },

        'apt': (args) => {
            if (args[0] !== 'install') return "Usage: apt install [package]";
            let progress = 0;
            startLiveProcess(() => {
                progress += 10;
                if (progress > 100) { setTimeout(stopProcess, 500); return "Installation complete."; }
                return `Reading package lists... Done\nBuilding dependency tree... Done\nInstalling ${args[1]} [${'#'.repeat(progress/10)}${'.'.repeat(10-progress/10)}] ${progress}%`;
            });
            return null;
        },

        'git': (args) => {
            if (args[0] === 'status') return "On branch main\nYour branch is up to date with 'origin/main'.\n\nnothing to commit, working tree clean";
            if (args[0] === 'log') return "commit a1b2c3d4e5f6\nAuthor: ZdeHav <contact@zdehav.cz>\nDate:   Wed May 6 10:00:00 2026 +0200\n\n    Initial hardware release";
            return "Usage: git [status|log|commit|push]";
        },

        'python': () => "Python 3.9.2 (default, Feb 28 2026, 17:03:44)\n>>> [ Interactive mode simulated ]\n>>> print('Hello Hardware World')\nHello Hardware World",

        'gcc': () => "gcc: fatal error: no input files\ncompilation terminated.",

        'sudo': (args) => {
            if (args[0] === 'su') {
                const overclockLines = ["[sudo] password for zdehav: ************", "Access Granted.", "WARNING: THERMAL LIMITS BYPASSED.", "INITIALIZING OVERCLOCKING SEQUENCE...", "MODE: HARDWARE GOD ACTIVE"];
                let i = 0;
                const interval = setInterval(() => {
                    if (i < overclockLines.length) { addLine(overclockLines[i], 'system'); i++; }
                    else {
                        clearInterval(interval);
                        document.documentElement.setAttribute('data-mode', 'overclock');
                        body.setAttribute('data-mode', 'overclock');
                        updatePrompt('root');
                        addLine("SYSTEM STATUS: CRITICAL - PERFORMANCE MAXIMIZED", 'system');
                    }
                }, 200);
                return "Elevating privileges...";
            }
            return "Usage: sudo su";
        },

        'reboot': () => {
            document.documentElement.removeAttribute('data-mode');
            body.removeAttribute('data-mode');
            updatePrompt('user');
            addLine("System rebooting...", 'system');
            setTimeout(() => { if (terminalHistory) terminalHistory.innerHTML = ''; addLine("Welcome to ZdeHav OS (Debian based)", 'system'); }, 1000);
            return null;
        },

        'rick': () => {
            setTimeout(() => { window.open('https://www.youtube.com/watch?v=dQw4w9WgXcQ', '_blank'); }, 2000);
            return `Never gonna give you up...\nNever gonna let you down...\nRedirecting...`;
        },

        'theme': (args) => {
            if (args[0] === 'prusa') { updateTheme('orange'); return 'Theme: Prusa Orange'; }
            if (args[0] === 'pcb') { updateTheme('green'); return 'Theme: PCB Green'; }
            return "Usage: theme [pcb|prusa]";
        }
    };

    // Bulk registration
    const mockCmds = [
        'cp', 'mv', 'ln', 'chmod', 'chown', 'chgrp', 'umask', 'chattr', 'lsattr',
        'less', 'more', 'head', 'tail', 'grep', 'sed', 'awk', 'cut', 'sort', 'uniq',
        'find', 'locate', 'whereis', 'which', 'tar', 'gzip', 'bzip2', 'zip', 'unzip',
        'vi', 'vim', 'emacs', 'diff', 'patch', 'cksum', 'md5sum', 'ps', 'pstree', 'pgrep', 'pkill', 'kill', 'xargs',
        'vmstat', 'iostat', 'sar', 'lsblk', 'fdisk', 'gdisk', 'mount', 'umount', 'uptime', 'screenfetch',
        'dmesg', 'journalctl', 'logread', 'lscpu', 'lsusb', 'lspci', 'chroot', 'systemctl', 'service',
        'traceroute', 'mtr', 'ip', 'ifconfig', 'netstat', 'ss', 'lsof', 'dig', 'nslookup', 'host', 'wget', 'aria2c',
        'ssh', 'scp', 'rsync', 'sftp', 'nmap', 'tcpdump', 'wireshark', 'iptables', 'nftables', 'ufw', 'firewall-cmd',
        'telnet', 'nc', 'socat', 'doas', 'useradd', 'usermod', 'userdel', 'groupadd', 'groupmod', 'groupdel',
        'passwd', 'chage', 'id', 'who', 'w', 'last', 'bash', 'zsh', 'fish', 'sh', 'alias', 'export', 'env',
        'cron', 'at', 'systemd-run', 'svn', 'make', 'cmake', 'g++', 'gdb', 'perl', 'ruby', 'lua', 'screen', 'tmux', 'nohup',
        'dnf', 'pacman', 'zypper', 'dpkg', 'rpm', 'flatpak', 'snap', 'pip', 'npm', 'cargo'
    ];
    mockCmds.forEach(cmd => {
        if (!commands[cmd]) commands[cmd] = () => `[ Simulation ]: Command '${cmd}' is available in a full ZdeHav OS install.\nThis web terminal is restricted to core hardware tools.`;
    });

    function updatePrompt(userType = 'user') {
        const user = userType === 'root' ? 'root' : 'zdehav';
        const symbol = userType === 'root' ? '#' : '$';
        const promptText = `${user}@izhome:${cwd.join('/')}${symbol}`;
        const promptEl = document.querySelector('.input-line .prompt');
        if (promptEl) promptEl.textContent = promptText;
    }

    function addLine(text, type = 'output') {
        if (!terminalHistory) return;
        const line = document.createElement('div');
        line.className = 'terminal-line';
        if (type === 'command') {
            const promptEl = document.querySelector('.input-line .prompt');
            const promptText = promptEl ? promptEl.textContent : 'zdehav@izhome:~$';
            line.innerHTML = `<span class="prompt">${promptText}</span> ${text}`;
        } else {
            line.textContent = text;
        }
        terminalHistory.appendChild(line);
        if (terminalBody) terminalBody.scrollTop = terminalBody.scrollHeight;
    }

    function startLiveProcess(renderFn) {
        if (!inputLine || !terminalHistory) return;
        inputLine.style.display = 'none';
        const appContainer = document.createElement('div');
        appContainer.id = 'activeApp';
        terminalHistory.appendChild(appContainer);
        const content = renderFn();
        if (content !== null) { appContainer.innerHTML = content; activeProcess = true; }
        else activeProcess = setInterval(() => { 
            appContainer.innerHTML = renderFn(); 
            if (terminalBody) terminalBody.scrollTop = terminalBody.scrollHeight; 
        }, 1000);
    }

    function stopProcess() {
        if (activeProcess) {
            if (typeof activeProcess === 'number') clearInterval(activeProcess);
            activeProcess = null;
            const app = document.getElementById('activeApp');
            if (app) { addLine('^C (Terminated)'); app.id = ''; }
            if (inputLine) inputLine.style.display = 'flex';
            if (terminalInput) terminalInput.focus();
        }
    }

    function renderHtop() {
        const cpu = Math.random() * 60 + 20;
        const mem = 128 + Math.random() * 20;
        return `CPU [${getBar(cpu, 30)} ${cpu.toFixed(1)}%]  Tasks: 42\nMem [${getBar((mem/512)*100, 30)} ${mem.toFixed(0)}/512MB]\n\nPID USER      PR  NI    VIRT    RES    SHR S  %CPU %MEM     TIME+ COMMAND\n 842 zdehav    20   0   48210  12420   8420 S   1.2  2.4  14h24:12 klipper\n 845 zdehav    20   0   24108   8420   4210 S   0.5  1.6   2h12:05 moonraker\n\n^C to exit`;
    }

    function getBar(p, w) {
        const f = Math.round((p / 100) * w);
        let b = '';
        for (let i = 0; i < w; i++) b += i < f ? '|' : ' ';
        return b;
    }

    function handleTab() {
        if (!terminalInput) return;
        const input = terminalInput.value;
        const parts = input.split(' ');
        const lastPart = parts[parts.length - 1];
        let matches = parts.length === 1 ? Object.keys(commands).filter(c => c.startsWith(lastPart)) : Object.keys(getDir(cwd)).filter(n => n.startsWith(lastPart));
        if (matches.length === 1) { parts[parts.length - 1] = matches[0]; terminalInput.value = parts.join(' '); }
        else if (matches.length > 1) addLine(matches.join('  '));
    }

    if (terminalInput) {
        terminalInput.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') { e.preventDefault(); handleTab(); }
            if (e.ctrlKey && e.key === 'c') { e.preventDefault(); stopProcess(); }
            if (e.key === 'Enter' && !activeProcess) {
                const val = terminalInput.value.trim();
                const pts = val.split(' ');
                const cmd = pts[0].toLowerCase();
                addLine(val, 'command');
                terminalInput.value = '';
                if (cmd && commands[cmd]) { const res = commands[cmd](pts.slice(1)); if (res !== null) addLine(res); }
                else if (cmd) addLine(`Command not found: ${cmd}`);
            }
        });
    }

    window.addEventListener('keydown', (e) => { if (e.ctrlKey && e.key === 'c' && activeProcess) { e.preventDefault(); stopProcess(); } });
    
    if (terminalBody) {
        terminalBody.addEventListener('click', () => { if (!terminalInput) return; if (!activeProcess) terminalInput.focus(); });
    }

    // --- Reveal on Scroll ---
    const revealObserver = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('active'); }), { threshold: 0.1 });
    document.querySelectorAll('[data-reveal]').forEach(e => revealObserver.observe(e));
    
    // --- Lightbox ---
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.innerHTML = '<img src="" alt="Enlarged Image">';
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector('img');

    document.addEventListener('click', (e) => {
        // Open lightbox
        if (e.target.closest('.project-gallery img')) {
            lightboxImg.src = e.target.src;
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevent scroll
        }
        // Close lightbox
        else if (lightbox.classList.contains('active')) {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // --- Mobile Menu ---
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close menu when clicking a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    updatePrompt();
});
