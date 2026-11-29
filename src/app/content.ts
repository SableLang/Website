/*
 * Everything the landing page lists and shows. The code samples are Sable as the language reference (spec/SYNTAX.md)
 * and the repository's README write it: keep them in step when the language changes.
 */

/** The hero's program and what it prints: the README's tour. */
export const HERO_SOURCE = `module Tour

/// A closed union: a \`match\` over it must cover every case.
union Shape {
    Circle(radius: F64)
    Rect(width: F64, height: F64)
}

protocol Describable {
    fn describe() -> String
}

extension Shape: Describable {
    var area: F64 => match self {
        case .Circle(let r)      => 3.14159 * r * r
        case .Rect(let w, let h) => w * h
    }

    fn describe() -> String => "a shape of area \\(area)"
}

union ShapeError { Negative(side: F64) }

/// Errors are typed: callers know exactly what can go wrong.
fn square(side: F64) throws(ShapeError) -> Shape {
    guard side >= 0.0 else {
        throw .Negative(side: side)
    }

    return .Rect(width: side, height: side)
}

fn main() {
    let shapes: Shape[] = [.Circle(radius: 1.0), .Rect(width: 2.0, height: 3.0)]
    var total = 0.0
    for shape in shapes {
        print(shape.describe())
        total += shape.area
    }

    print("total area: \\(total)")

    do {
        print(try square(side: 4.0).describe())
        print(try square(side: -1.0).describe())
    } catch .Negative(let side) {
        print("a side cannot be \\(side)")
    }
}`;

export const HERO_OUTPUT = `$ sable run tour.sb
a shape of area 3.14159
a shape of area 6.0
total area: 9.14159
a shape of area 16.0
a side cannot be -1.0`;

export const FIGURES = [
  { value: '3', label: 'memory tiers, chosen per type' },
  { value: '0', label: 'lifetime annotations to write' },
  { value: '1', label: 'tool to build, test, format and debug' },
  { value: '36', label: 'standard library modules' }
];

// ------------------------------------------------------------------ values

export const VALUES_SOURCE = `struct Vec3 { x: F32, y: F32, z: F32 }      // 12 bytes, no header

public union Outcome<T, E> {
    Ok(T)
    Err(E)

    fn map<U>(_ f: (T) -> U) -> Outcome<U, E> {
        return match self {
            case .Ok(let v)  => .Ok(f(v))
            case .Err(let e) => .Err(e)
        }
    }
}

fn render(v: Int | String | Vec3) -> String {
    if v is Int    { return v.toString() }    // narrowed to Int
    if v is String { return v }               // narrowed to String
    return "\\(v.x), \\(v.y), \\(v.z)"           // only Vec3 is left
}

fn total(_ values: some Sequence<Int>) -> Int {   // specialised, static
    var sum = 0
    for v in values { sum += v }
    return sum
}

fn draw(_ shapes: (any Drawable)[]) { }           // boxed, dynamic: you can see it`;

export const VALUE_FEATURES = [
  {
    title: 'Protocols, not hierarchies',
    body: 'Associated types, default implementations, retroactive conformance and constrained extensions. Classes inherit when you want identity; protocols carry the abstraction.',
    link: '/docs/protocols'
  },
  {
    title: 'Closed unions, exhaustive match',
    body: 'Tagged unions with payloads, matched as a statement or an expression. A missing case is a compile error that names it, and structural unions like Int | String narrow by flow.',
    link: '/docs/pattern-matching'
  },
  {
    title: 'some and any, visible',
    body: 'Generics are specialised for speed by default. When you want one boxed copy with dynamic dispatch, you write any — so the cost is in the code, not hidden in it.',
    link: '/docs/generics'
  },
  {
    title: 'The array family',
    body: 'Fixed, inline, bounded, grow-only and grow-and-shrink arrays, and non-copying slices: each kind says how it can change, and what references into it can rely on.',
    link: '/docs/collections'
  }
];

// ------------------------------------------------------------------ memory

export const TIERS = [
  {
    tier: 'Tier 0',
    name: 'struct',
    body: 'Inline bytes: no header, no reference count, copied on assignment. The default for data.',
    cost: 'zero'
  },
  {
    tier: 'Tier 1',
    name: 'region',
    body: 'A scoped arena: bump-allocate a thousand values and free them all in one store at the end.',
    cost: 'a bump pointer'
  },
  {
    tier: 'Tier 2',
    name: 'class',
    body: 'Objects with identity: automatic reference counting, weak and unowned references, full reflection.',
    cost: 'a header and ARC'
  }
];

export const MEMORY_SOURCE = `@noncopy struct FileHandle {
    private let fd: I32
    deinit { sys.close(fd) }        // runs exactly when the last owner goes
}

let a = FileHandle.open("log.txt")
let b = a                           // moves
use(a)                              // error: 'a' was moved to 'b'

fn parse(src: String) -> Ast.Module {
    region arena {                  // reserve, bump, release in one store
        let tokens = arena.alloc(Token[>..]())
        lex(src, into: &tokens)
        return parseModule(tokens, in: arena).toOwned()
    }                               // the whole arena is freed here
}

fn longest(_ a: String&, _ b: String&) -> String& {
    return a.count >= b.count ? a : b   // root inferred as {a, b}: no lifetimes
}`;

export const MEMORY_DIAGNOSTIC = `error[S3061]: cannot return a reference rooted in local 'tmp'
  --> src/parse.sb:41:12
   |
41 |     return &tmp.name
   |            ^^^^^^^^^ 'tmp' dies at the end of this function
   |
help: three ways to fix this
   |  - return an owned value:        return tmp.name.toOwned()
   |  - allocate in the caller's region: fn f(in r: region) -> String&
   |  - return the whole value:       return tmp`;

export const MEMORY_POINTS = [
  'Move-only types for handles, locks and buffers: use after move is a compile error.',
  'Exclusive access to mutable state, checked statically where it can be and at run time where it cannot.',
  'References with inferred roots: nothing that refers to a value may outlive it, and you never write a lifetime.',
  'Escape analysis removes the retain and release pairs a borrowed value does not need.',
  'Opt-in inline layout: a value with no absolute pointers, written to disk or a socket as it is.'
];

// ------------------------------------------------------------------ errors

export const ERRORS_SOURCE = `union IoError { NotFound(path: String), Denied, Interrupted }

fn read(_ path: String) throws(IoError) -> String { }

fn load() throws(AppError) {
    let text = try read("a.txt")                 // propagates, converted by From
    let maybe = try? read("b.txt")               // a String?
    let config = try read("c.txt") catch { "" }  // an inline fallback

    do {
        let notes = try read("d.txt")
    } catch .NotFound(let path) {
        log.warn("missing \\(path)")
    } catch {
        throw .io(error)
    }
}

let port = configured ?? throw ConfigError.Missing("port")`;

export const ERROR_POINTS = [
  { title: 'Typed', body: 'throws(E) says exactly what can fail, and a catch that misses a case does not compile.' },
  { title: 'Cheap', body: 'Errors compile to a discriminated return value, not to unwinding tables.' },
  { title: 'Composable', body: 'rethrows, throwing sequences with for try, and throw as an expression.' },
  {
    title: 'Separate from panics',
    body: 'precondition, fatalError and unreachable stop the program; errors are values.'
  }
];

// ------------------------------------------------------------------ concurrency

export const CONCURRENCY_SOURCE = `async fn main() throws {
    async let a = fetch(url1)           // starts now, alongside
    async let b = fetch(url2)
    let both = try await (a, b)         // structured: both awaited here

    await withTaskGroup(of: Response?.self) { group in
        for u in urls { group.spawn { try? await fetch(u) } }
        for await r in group { handle(r) }   // in the order they finish
    }
}

actor Counter {
    private var value = 0
    fn increment() { value += 1 }       // isolated: callers await
    nonisolated let id: UUID            // immutable, read freely
}

let c = Counter()
await c.increment()`;

export const CONCURRENCY_POINTS = [
  'Child tasks cannot outlive the scope that started them, and are cancelled with it.',
  'Cancellation is cooperative, and a sleeping task wakes at once with CancellationError.',
  'Sendable is checked at every isolation boundary, at compile time.',
  'Threads and parallel loops are there too, under the same Sendable rules.'
];

// ------------------------------------------------------------------ more

export const MORE_FEATURES = [
  {
    title: 'Reflection you opt into',
    body: 'Every type has cheap static metadata. Full reflection, dynamic calls and attribute reading are for the types marked @reflectable; a program that asks for none carries none.',
    link: '/docs/types-at-run-time',
    code: '@reflectable(callable) class Document { }'
  },
  {
    title: 'Generators, not macros',
    body: 'Source generators are ordinary Sable functions that read declarations and write new files while a package builds. Nothing is rewritten; every tool sees the result.',
    link: '/docs/derivation-and-generators',
    code: '@derive(Equatable, Hashable, Debug)'
  },
  {
    title: 'Code that runs while compiling',
    body: 'const functions, comptime blocks and conditional compilation compute tables and check invariants before the program exists.',
    link: '/docs/compile-time',
    code: 'const Table = buildTable()'
  },
  {
    title: 'Lazy sequences with yield',
    body: 'A function that yields is a generator: no allocation to iterate, throwing and async forms included.',
    link: '/docs/functions',
    code: 'fn evens() -> some Sequence<Int>'
  },
  {
    title: 'Formatting in the string',
    body: 'Interpolation takes a format spec — width, alignment, precision, radix, separators — checked against the value’s type.',
    link: '/docs/strings-and-characters',
    code: '"\\(price:>10.2)"  "\\(n:#06x)"'
  },
  {
    title: 'C on both sides',
    body: '@extern and @export follow the platform’s C calling convention, and sable bindgen writes the declarations from a header.',
    link: '/docs/unsafe-and-interop',
    code: '@extern("c") unsafe fn sqlite3_open(…)'
  }
];

// ------------------------------------------------------------------ toolchain

export const COMMANDS = [
  { name: 'sable run', body: 'Compile and run a package, or a single file.' },
  { name: 'sable check', body: 'Type-check without generating code: fast.' },
  { name: 'sable test', body: '@test functions, and with --doc the examples in your doc comments.' },
  { name: 'sable bench', body: '@bench functions, compared with a baseline.' },
  { name: 'sable fmt', body: 'One format, no options, by design.' },
  { name: 'sable lint · fix', body: 'Lints at the levels your manifest sets, and their fixes.' },
  { name: 'sable doc', body: 'HTML documentation and a JSON symbol graph.' },
  { name: 'sable debug', body: 'A debug build under lldb, with Sable-aware formatters.' },
  { name: 'sable add · publish', body: 'Dependencies and the registry, editing your manifest for you.' },
  { name: 'sable explain', body: 'The full explanation of any compiler diagnostic.' },
  { name: 'sable bindgen', body: 'Sable declarations for a C header.' },
  { name: 'sable lsp', body: 'The language server, for any editor.' }
];

export const MANIFEST_SOURCE = `import Sable.Build

let manifest = Package {
    name: "hello",
    version: "0.1.0",
    edition: 2027,
    dependencies: [
        .registry("sable-json", "^1.2"),
        .path("shared", "../shared"),
        .git("http", "https://github.com/example/http.git", tag: "v0.4.0"),
    ],
}`;

export const INSTALL_SOURCE = `git clone https://github.com/Rikarin/Sable.git
cd Sable && dotnet publish src/Sable.Driver -c Release -o ~/.sable/bin
sable new hello && cd hello && sable run`;

export const EDITORS = ['VS Code', 'Vim and Neovim', 'Helix', 'Emacs', 'Sublime Text', 'any LSP editor'];
