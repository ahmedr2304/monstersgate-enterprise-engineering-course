# TASK-001 — Init Plan | Design a URL Shortener (HLD)
Scenario : You're designing a URL shortening service (like bit.ly). Users submit a long URL and get a short one. Visiting the short URL redirects to the original.

## The Idea in One Minute

We want a service like bit.ly: a user submits a long URL, we save it, and we return a short URL. When a visitor opens the short URL, we return the destination address to their browser. The browser then opens the original website.

Illustrative example:

| Input | Output |
| --- | --- |
| `https://example.com/articles/system-design?language=en` | `https://short.example/0000021` |

Shortening does not compress the URL text. We store an association between a **short code** and an **original URL**. This association is called a **mapping**.

The reference design uses one application that can run on several servers,
PostgreSQL to store links, and Redis to speed up repeated lookups. 
Replication and failover support the availability and recovery targets.

## Part 1 — Requirements: What Must the System Do?

### 1.1 Five Functional Requirements
| ID | Requirement | Example or Acceptance Condition |
| --- | --- | --- |
| FR-01 | create short link | Save an allowed destination under an unused code. Return success only after the save is durably committed. The link must work immediately after successful creation. |
| FR-02 | Redirect to the saved destination | Opening an existing code returns a redirect to the original URL |
| FR-03 | Validate inputs. | Accept an absolute HTTP or HTTPS URL with a host and a proposed maximum size of 2,048 UTF-8 bytes.  |
| FR-04 | Support an available custom alias. | A user can request a name such as `StudyNotes`.  |
| FR-05 | Handle missing codes. | Return Not Found when the code does not exist. |

### 1.2 Five NonFunctional Requirements
| ID | Quality | Proposed Target 
| --- | --- | --- | 
| NFR-01 | Response time | Redirect p99 ≤100 ms and creation p99 ≤300 ms during healthy operation under the load in NFR-03.  |
| NFR-02 | Availability | At least 99.9% of eligible requests for each operation receive a correct response within one second over a calendar month.  |
| NFR-03 | Capacity | Support 100 million creations per month and 100 reads per write. |

### 1.3 Mark which requirements you'd consider `out of scope` for v1 and justify why?
| Excluded Feature | Reason and Consequence |
| --- | --- |
| User-selected expiry | Defers link lifecycle rules and cache invalidation.|
| Per-link visit analytics | Defers event collection and reporting. Service health, latency, and error measurements remain necessary. |

---

## Part 3 — High-Level Design: Components and Request Flows

HLD shows the major components and their relationships
### 3.1 Architecture Diagram

```mermaid
flowchart TD
    C["Client / Browser"] --> L["HA Load Balancer"]
    L --> A1["App Server 1"]
    L --> A2["App Server 2"]
    A1 --> R["Redis Cache"]
    A2 --> R
    A1 --> D["PostgreSQL"]
    A2 --> D
   
   
```
### 3.2 Sequence Diagram

### 3.2.1 Create-Link Flow

1. The client sends `POST /links` with the long URL and an optional alias.
2. The load balancer selects a healthy application server.
3. The application validates the URL and optional alias.
4. Without an alias, it gets a number from a database sequence and encodes it in Base62.
5. It attempts to save the mapping. The database prevents duplicate codes or aliases.
6. It returns `201 Created` and the short URL.
7. Populating the cache is not required during creation. The first visit can read from the primary if the cache has no entry.

```mermaid
sequenceDiagram
    participant C as Client
    participant L as Load Balancer
    participant A as App Server
    participant D as PostgreSQL 
    C->>L: POST /links
    L->>A: Forward request
    A->>A: Validate URL and optional alias
    opt No custom alias
        A->>D: Get next sequence value
        D-->>A: Number
        A->>A: Encode Base62
    end
    A->>D: Insert mapping
    Note over D: Enforce uniqueness 
    D-->>A: Commit confirmed
    A-->>L: 201 and short URL
    L-->>C: Short URL
```

### 3.2.2 Redirect Flow

1. The browser requests a short link, such as `GET /0000021`.
2. The load balancer forwards the request to a healthy application instance.
3. The application looks up the code in Redis.
4. On a cache hit, it returns `302 Found` with the destination in the `Location` header.
5. On a cache miss, it queries the PostgreSQL primary. If found, it adds a cache copy and returns the redirect.
6. If a successful database lookup finds no record, it returns `404 Not Found`.
7. The browser requests the original website itself. That request is outside our service .

```mermaid
sequenceDiagram
    participant C as Browser
    participant L as Load Balancer
    participant A as App Server
    participant R as Redis
    participant D as PostgreSQL 
    C->>L: GET /code
    L->>A: Forward request
    A->>R: Find code
    alt Cache hit
        R-->>A: Original URL
        A-->>L: 302 and Location
    else Cache miss
        R-->>A: Missing
        A->>D: Find code
        alt Mapping exists
            D-->>A: Original URL
            A->>R: Cache mapping
            A-->>L: 302 and Location
        else Mapping missing
            D-->>A: Not found
            A-->>L: 404
        end
    end
    L-->>C: Response
```

### 3.3 Write a short explanation (5-8 lines) of the role of each component

**- Client / Browser:**

1. Sends a long URL over HTTPS to create a short link.
2. Can request an optional alias under the stated rules.
3. Receives the short link after it has been saved successfully.
4. Receives a redirect response when opening that link.
5. Opens the original website itself, our service does not transfer that website's content.

**- HA Load Balancer:**

1. Provides a stable public entry point for requests.
2. Distributes requests across healthy application instances.
3. Runs health checks to identify servers that are not ready.
4. Removes failed servers from rotation and sends requests to healthy ones.
5. Uses a redundant entry point because one standalone load balancer would remain a failure point.

**- App Servers:**

1. Run copies of the same application and can be increased when needed.
2. Do not keep links as permanent local state, so users do not depend on a particular server.
3. Validate inputs, generate codes, and handle naming conflicts.
4. Read the cache and use the database when an entry is missing.
5. Return creation, redirect, or error responses .

**- PostgreSQL :**

1. Stores `short_code`, `long_url`, and `created_at` for each link.
2. Enforces a non-null, unique code using case-sensitive matching.
3. Sends writes and cache-miss reads to the primary in this design.


**- Redis Cache:**

1. Keeps rebuildable copies of code-to-destination mappings.
2. Is accessed by the application, which retains responsibility for request handling.
3. Serves cached links without reading the database on every request.

