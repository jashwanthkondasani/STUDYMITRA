export type ConceptSubject = 'Python' | 'SQL' | 'Linux';
export type ConceptLevel = 'Basic' | 'Medium';

export interface ConceptProblem {
  question: string;
  answer: string;
}

export interface ConceptTopic {
  id: string;
  subject: ConceptSubject;
  title: string;
  level: ConceptLevel;
  keyPoints: string[];
  codeExample: string;
  codeLang: string;
  problems: ConceptProblem[];
}

export const CONCEPT_TOPICS: ConceptTopic[] = [
  // =========================
  // PYTHON (BASICS -> MEDIUM)
  // =========================
  {
    id: 'py-basics-types',
    subject: 'Python',
    title: 'Variables, Strings & Slicing',
    level: 'Basic',
    keyPoints: [
      'Strings are immutable; slicing s[start:stop:step] creates a new string in O(K).',
      'Use f-strings for clean formatting and .strip(), .split(), .join() for text parsing.',
      'Reverse any sequence with s[::-1]; check palindrome cleanly with s == s[::-1].',
    ],
    codeLang: 'python',
    codeExample: `s = "  Interview Prep  "
clean = s.strip().lower()        # "interview prep"
words = clean.split()            # ["interview", "prep"]
joined = "-".join(words)         # "interview-prep"
rev = words[0][::-1]             # "weivretni"`,
    problems: [
      {
        question: 'Reverse words in a sentence ("hello world python" -> "python world hello").',
        answer: `' '.join(sentence.strip().split()[::-1])`,
      },
      {
        question: 'Count vowels in a string ignoring case.',
        answer: `sum(1 for ch in s.lower() if ch in "aeiou")`,
      },
    ],
  },
  {
    id: 'py-collections',
    subject: 'Python',
    title: 'Lists, Tuples, Sets & Dictionaries',
    level: 'Basic',
    keyPoints: [
      'List: ordered & mutable (O(1) append, O(N) search). Tuple: ordered & immutable (hashable).',
      'Set: unordered unique elements with O(1) average membership check (`in`).',
      'Dict: key-value map with O(1) average lookup; use dict.get(k, 0) or collections.Counter.',
    ],
    codeLang: 'python',
    codeExample: `from collections import Counter

nums = [1, 2, 2, 3, 1, 4]
unique = set(nums)               # {1, 2, 3, 4}
freq = Counter(nums)             # Counter({1: 2, 2: 2, 3: 1, 4: 1})
top_item = freq.most_common(1)   # [(1, 2)]`,
    problems: [
      {
        question: 'Find the first non-repeating character in a string.',
        answer: `freq = Counter(s)
for i, ch in enumerate(s):
    if freq[ch] == 1:
        return i
return -1`,
      },
      {
        question: 'Remove duplicates from a list while preserving original order.',
        answer: `list(dict.fromkeys(nums))`,
      },
    ],
  },
  {
    id: 'py-functions-lambda',
    subject: 'Python',
    title: 'Functions, *args, **kwargs & Lambda',
    level: 'Basic',
    keyPoints: [
      '*args collects variable positional arguments as a tuple; **kwargs collects keyword args as a dict.',
      'Default mutable arguments (def f(x=[])) persist across calls — always use None instead.',
      'lambda creates small inline functions commonly used with sorted(..., key=...).',
    ],
    codeLang: 'python',
    codeExample: `def add_item(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket

users = [("Alice", 25), ("Bob", 20), ("Cara", 25)]
sorted_users = sorted(users, key=lambda u: (u[1], u[0]))`,
    problems: [
      {
        question: 'Sort a list of dicts [{"name": "a", "score": 90}, ...] by score descending, then name ascending.',
        answer: `sorted(items, key=lambda x: (-x["score"], x["name"]))`,
      },
    ],
  },
  {
    id: 'py-comprehensions-gen',
    subject: 'Python',
    title: 'Comprehensions & Generators',
    level: 'Medium',
    keyPoints: [
      'List/dict/set comprehensions offer concise transformations in a single pass.',
      'Generators (`yield` or `(x for x in ...)`) evaluate lazily with O(1) memory for large streams.',
      'Use `any()` and `all()` with generator expressions for short-circuit checks.',
    ],
    codeLang: 'python',
    codeExample: `squares = {x: x * x for x in range(1, 6) if x % 2 == 1}

def fib_gen(limit):
    a, b = 0, 1
    for _ in range(limit):
        yield a
        a, b = b, a + b

even_exists = any(x % 2 == 0 for x in [1, 3, 4, 7])  # True`,
    problems: [
      {
        question: 'Flatten a 2D matrix [[1, 2], [3, 4]] into [1, 2, 3, 4] using a comprehension.',
        answer: `[val for row in matrix for val in row]`,
      },
      {
        question: 'Invert a dictionary {k: v} into {v: k} assuming unique values.',
        answer: `{v: k for k, v in d.items()}`,
      },
    ],
  },
  {
    id: 'py-oop-dunder',
    subject: 'Python',
    title: 'OOP, Inheritance & Dunder Methods',
    level: 'Medium',
    keyPoints: [
      '__init__ initializes instances; __str__ is user-friendly output; __repr__ is developer representation.',
      '@classmethod receives cls; @staticmethod has no implicit self/cls; @property exposes computed attributes.',
      'MRO (Method Resolution Order) uses C3 linearization for multiple inheritance (`Class.mro()`).',
    ],
    codeLang: 'python',
    codeExample: `class BankAccount:
    def __init__(self, owner: str, balance: float = 0.0):
        self.owner = owner
        self._balance = balance

    @property
    def balance(self) -> float:
        return self._balance

    def deposit(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("Amount must be positive")
        self._balance += amount`,
    problems: [
      {
        question: 'What is the difference between `is` and `==` in Python?',
        answer: '`==` checks value equality (__eq__), while `is` checks object identity in memory (same id()). Always use `is None` for None checks.',
      },
    ],
  },
  {
    id: 'py-decorators-context',
    subject: 'Python',
    title: 'Decorators, Closures & Context Managers',
    level: 'Medium',
    keyPoints: [
      'Decorators wrap functions to add logging, timing, auth, or caching (`@functools.wraps` preserves metadata).',
      'Context managers (`with`) guarantee resource cleanup via `__enter__` and `__exit__`.',
      'Use `@functools.lru_cache` for fast memoization of recursive DP problems.',
    ],
    codeLang: 'python',
    codeExample: `import time
from functools import wraps, lru_cache

def timer(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        t0 = time.perf_counter()
        res = fn(*args, **kwargs)
        print(f"{fn.__name__}: {time.perf_counter() - t0:.4f}s")
        return res
    return wrapper

@lru_cache(maxsize=None)
def climb_stairs(n: int) -> int:
    return n if n <= 2 else climb_stairs(n - 1) + climb_stairs(n - 2)`,
    problems: [
      {
        question: 'Write a decorator `retry(times)` or simple single-retry wrapper for a flaky function.',
        answer: `def retry_once(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            return fn(*args, **kwargs)
        except Exception:
            return fn(*args, **kwargs)
    return wrapper`,
      },
    ],
  },
  {
    id: 'py-medium-problems',
    subject: 'Python',
    title: 'Medium Python Coding Problems',
    level: 'Medium',
    keyPoints: [
      'Interviewers often test clean Pythonic implementations of merging intervals, grouping data, and top-K frequency.',
      'Prefer `heapq.nlargest` or `Counter.most_common` over full sorting when K << N.',
      'Watch out for shallow vs deep copy (`copy.deepcopy`) on nested lists/dicts.',
    ],
    codeLang: 'python',
    codeExample: `from collections import defaultdict

# Group employees by department
records = [("Eng", "Alice"), ("HR", "Bob"), ("Eng", "Charlie")]
by_dept = defaultdict(list)
for dept, name in records:
    by_dept[dept].append(name)`,
    problems: [
      {
        question: 'Find the top K frequent elements in `nums`.',
        answer: `from collections import Counter
def top_k_frequent(nums: list[int], k: int) -> list[int]:
    return [num for num, _ in Counter(nums).most_common(k)]`,
      },
      {
        question: 'Merge two dictionaries summing values for common keys.',
        answer: `merged = d1.copy()
for k, v in d2.items():
    merged[k] = merged.get(k, 0) + v`,
      },
    ],
  },

  // =========================
  // SQL (BASICS -> MEDIUM)
  // =========================
  {
    id: 'sql-select-filter',
    subject: 'SQL',
    title: 'SELECT, WHERE, DISTINCT & ORDER BY',
    level: 'Basic',
    keyPoints: [
      'Logical execution order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT.',
      'Use `IS NULL` / `IS NOT NULL` (never `= NULL`).',
      'Use `LIKE` (`%` multi-char, `_` single-char) and `BETWEEN` (inclusive) for filtering.',
    ],
    codeLang: 'sql',
    codeExample: `SELECT DISTINCT department, salary
FROM employees
WHERE status = 'active'
  AND manager_id IS NOT NULL
ORDER BY salary DESC
LIMIT 10;`,
    problems: [
      {
        question: 'Fetch top 5 highest-paid active engineers whose name starts with "A".',
        answer: `SELECT name, salary
FROM employees
WHERE department = 'Engineering' AND name LIKE 'A%'
ORDER BY salary DESC
LIMIT 5;`,
      },
    ],
  },
  {
    id: 'sql-agg-groupby',
    subject: 'SQL',
    title: 'Aggregations, GROUP BY & HAVING',
    level: 'Basic',
    keyPoints: [
      'COUNT(*) counts all rows including NULLs; COUNT(col) ignores NULLs.',
      'WHERE filters rows before grouping; HAVING filters groups after aggregation.',
      'Every non-aggregated column in SELECT must appear in GROUP BY.',
    ],
    codeLang: 'sql',
    codeExample: `SELECT department_id,
       COUNT(*) AS headcount,
       ROUND(AVG(salary), 2) AS avg_salary
FROM employees
WHERE hire_date >= '2024-01-01'
GROUP BY department_id
HAVING COUNT(*) >= 5;`,
    problems: [
      {
        question: 'Find duplicate email addresses in a `users` table.',
        answer: `SELECT email, COUNT(*) AS cnt
FROM users
GROUP BY email
HAVING COUNT(*) > 1;`,
      },
    ],
  },
  {
    id: 'sql-joins',
    subject: 'SQL',
    title: 'JOINS: INNER, LEFT, RIGHT & SELF',
    level: 'Basic',
    keyPoints: [
      'INNER JOIN returns only matching rows in both tables.',
      'LEFT JOIN keeps all rows from the left table and fills NULLs for unmatched right rows (great for finding missing records).',
      'SELF JOIN joins a table to itself (e.g., employee-to-manager relationships).',
    ],
    codeLang: 'sql',
    codeExample: `-- Employees who earn more than their manager
SELECT e.name AS employee, e.salary
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;`,
    problems: [
      {
        question: 'Find customers who have never placed an order.',
        answer: `SELECT c.id, c.name
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
WHERE o.id IS NULL;`,
      },
    ],
  },
  {
    id: 'sql-subqueries-cte',
    subject: 'SQL',
    title: 'Subqueries & CTEs (WITH)',
    level: 'Medium',
    keyPoints: [
      'CTEs (`WITH cte AS (...)`) break complex queries into readable, reusable steps.',
      'Correlated subqueries run once per outer row — rewrite with JOIN or CTE for better performance.',
      'EXISTS often outperforms IN on large subqueries because it stops at the first match.',
    ],
    codeLang: 'sql',
    codeExample: `WITH dept_avg AS (
    SELECT department_id, AVG(salary) AS avg_sal
    FROM employees
    GROUP BY department_id
)
SELECT e.name, e.salary, d.avg_sal
FROM employees e
JOIN dept_avg d ON e.department_id = d.department_id
WHERE e.salary > d.avg_sal;`,
    problems: [
      {
        question: 'Find the 2nd highest distinct salary from `employees`.',
        answer: `SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);`,
      },
    ],
  },
  {
    id: 'sql-window-functions',
    subject: 'SQL',
    title: 'Window Functions (RANK, DENSE_RANK, LAG)',
    level: 'Medium',
    keyPoints: [
      'Window functions keep all rows (unlike GROUP BY) while computing across a `PARTITION BY` window.',
      'ROW_NUMBER: 1,2,3,4 | RANK: 1,2,2,4 | DENSE_RANK: 1,2,2,3.',
      'LAG() / LEAD() access previous or next row values for day-over-day growth or session checks.',
    ],
    codeLang: 'sql',
    codeExample: `SELECT department_id, name, salary,
       DENSE_RANK() OVER (
           PARTITION BY department_id
           ORDER BY salary DESC
       ) AS dept_rank
FROM employees;`,
    problems: [
      {
        question: 'Get top 3 salaries in each department (handling ties properly).',
        answer: `WITH ranked AS (
    SELECT department_id, name, salary,
           DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rnk
    FROM employees
)
SELECT department_id, name, salary
FROM ranked
WHERE rnk <= 3;`,
      },
      {
        question: 'Compute a running cumulative revenue total ordered by `order_date`.',
        answer: `SELECT order_date, amount,
       SUM(amount) OVER (ORDER BY order_date) AS running_total
FROM orders;`,
      },
    ],
  },
  {
    id: 'sql-indexes-perf',
    subject: 'SQL',
    title: 'Indexes, Constraints & Optimization',
    level: 'Medium',
    keyPoints: [
      'B-Tree indexes speed up WHERE, JOIN, and ORDER BY lookups at the cost of extra write overhead.',
      'Composite index `(a, b)` follows leftmost prefix rule: helps queries on `(a)` or `(a, b)`, not `(b)` alone.',
      'Avoid wrapping indexed columns in functions (`WHERE YEAR(created_at) = 2026`); use range predicates instead.',
    ],
    codeLang: 'sql',
    codeExample: `CREATE INDEX idx_orders_user_date ON orders (user_id, created_at);

-- SARGable (uses index)
SELECT * FROM orders
WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01';`,
    problems: [
      {
        question: 'Why is `SELECT *` discouraged in production queries?',
        answer: 'It prevents covering-index optimizations, wastes network/memory bandwidth, and can break callers when table schemas evolve.',
      },
    ],
  },

  // =========================
  // LINUX (BASICS -> MEDIUM)
  // =========================
  {
    id: 'linux-nav-files',
    subject: 'Linux',
    title: 'Navigation & File Operations',
    level: 'Basic',
    keyPoints: [
      '`pwd`, `ls -la`, `cd` for navigation; `mkdir -p` creates nested directories cleanly.',
      '`cp -r`, `mv`, `rm -rf` for copying, moving/renaming, and removing.',
      '`find` locates files by name, type, size, or modified time.',
    ],
    codeLang: 'bash',
    codeExample: `ls -lhS                     # List sorted by human-readable size
find /var/log -name "*.log" -mtime -7   # Modified in last 7 days
mkdir -p app/logs/archive`,
    problems: [
      {
        question: 'Find all `.py` files larger than 100KB in the current directory.',
        answer: `find . -type f -name "*.py" -size +100k`,
      },
    ],
  },
  {
    id: 'linux-view-search',
    subject: 'Linux',
    title: 'Viewing Logs & Searching with grep',
    level: 'Basic',
    keyPoints: [
      '`head -n 20` / `tail -n 50` inspect start/end of files; `tail -f` streams live logs.',
      '`grep -rn "pattern" dir/` recursively searches text with line numbers.',
      'Use `grep -i` for case-insensitive, `-v` to invert match, `-c` to count matches.',
    ],
    codeLang: 'bash',
    codeExample: `tail -f /var/log/app.log | grep --line-buffered "ERROR"
grep -rn "TODO" src/
grep -ic "timeout" server.log`,
    problems: [
      {
        question: 'Search recursively for "Connection refused" in `/var/log` ignoring case.',
        answer: `grep -rni "Connection refused" /var/log`,
      },
    ],
  },
  {
    id: 'linux-permissions',
    subject: 'Linux',
    title: 'Permissions & Ownership (chmod / chown)',
    level: 'Basic',
    keyPoints: [
      'Permissions map to User (u), Group (g), Others (o): Read=4, Write=2, Execute=1.',
      '`755` = rwxr-xr-x (executables/dirs); `644` = rw-r--r-- (regular files); `600` = SSH keys.',
      '`chown user:group file` changes ownership; `-R` applies recursively.',
    ],
    codeLang: 'bash',
    codeExample: `chmod +x deploy.sh          # Make script executable
chmod 600 ~/.ssh/id_rsa     # Restrict private key
sudo chown -R www-data:www-data /var/www/app`,
    problems: [
      {
        question: 'What does `chmod 750 script.sh` allow?',
        answer: 'Owner can read/write/execute (7), group can read/execute (5), and others have no permissions (0).',
      },
    ],
  },
  {
    id: 'linux-pipes-text',
    subject: 'Linux',
    title: 'Pipes, Redirection, awk & sed',
    level: 'Medium',
    keyPoints: [
      '`>` overwrites stdout, `>>` appends, `2>&1` merges stderr into stdout, `|` pipes stdout to next command.',
      '`sort | uniq -c | sort -nr` is the classic interview pattern for frequency counts.',
      '`awk` extracts/transforms columns; `sed` performs stream find-and-replace.',
    ],
    codeLang: 'bash',
    codeExample: `# Top 5 most frequent IP addresses in access.log
awk '{print $1}' access.log | sort | uniq -c | sort -nr | head -5

# Replace port in config in-place
sed -i 's/PORT=3000/PORT=8000/g' .env`,
    problems: [
      {
        question: 'Count how many unique users appear in column 2 of a comma-separated `users.csv`.',
        answer: `cut -d',' -f2 users.csv | sort -u | wc -l`,
      },
    ],
  },
  {
    id: 'linux-processes-disk',
    subject: 'Linux',
    title: 'Processes, Memory & Disk Debugging',
    level: 'Medium',
    keyPoints: [
      '`ps aux | grep <name>` lists running processes; `kill -15 <pid>` asks gracefully, `kill -9` force-kills.',
      '`df -h` shows filesystem disk usage; `du -sh *` shows directory sizes.',
      '`free -h` and `top` / `htop` inspect RAM, swap, CPU load averages, and zombie processes.',
    ],
    codeLang: 'bash',
    codeExample: `ps aux --sort=-%mem | head -10   # Top memory-consuming processes
du -sh /var/log/* | sort -h      # Largest log directories
df -h                            # Disk space remaining`,
    problems: [
      {
        question: 'A service fails with "No space left on device" even though `df -h` shows space. What can cause this?',
        answer: 'Exhausted inodes (`df -i`) from millions of tiny files, or a deleted file still held open by a running process (`lsof +L1`).',
      },
    ],
  },
  {
    id: 'linux-networking',
    subject: 'Linux',
    title: 'Networking, Ports & Service Checks',
    level: 'Medium',
    keyPoints: [
      '`ss -tulpn` (or `lsof -i :8000`) shows which process is listening on a port.',
      '`curl -i` / `curl -sS` tests HTTP endpoints and response headers.',
      '`systemctl status/restart <service>` and `journalctl -u <service> -n 100` debug systemd services.',
    ],
    codeLang: 'bash',
    codeExample: `ss -tulpn | grep 8000             # Check what is bound to port 8000
curl -s -o /dev/null -w "%{http_code}\\n" http://127.0.0.1:8000/api/health
journalctl -u nginx --since "1 hour ago"`,
    problems: [
      {
        question: 'How do you find and stop the process occupying port 8000?',
        answer: 'Run `lsof -ti :8000` (or `ss -tulpn | grep 8000`) to get the PID, then run `kill -15 <PID>`.',
      },
    ],
  },
];
