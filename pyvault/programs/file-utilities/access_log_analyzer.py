"""
Web Server Access Log Analyzer (Combined Log Format)
Extracts IPs, response codes, bandwidth, and identifies suspicious 4xx/5xx patterns.
"""

import re
from collections import Counter
from typing import Dict, Any, List

LOG_PATTERN = re.compile(
    r'(?P<ip>[\d\.]+)\s+-\s+-\s+\[(?P<time>[^\]]+)\]\s+'
    r'"(?P<method>[A-Z]+)\s+(?P<path>[^\s]+)\s+HTTP/[\d\.]+"\s+'
    r'(?P<status>\d{3})\s+(?P<bytes>\d+|-)'
)

def analyze_logs(log_content: str) -> Dict[str, Any]:
    """Parses multi-line log string and computes traffic aggregations."""
    total_requests = 0
    total_bytes = 0
    status_counter = Counter()
    ip_counter = Counter()
    endpoint_counter = Counter()
    
    for line in log_content.strip().splitlines():
        line = line.strip()
        if not line:
            continue
            
        match = LOG_PATTERN.match(line)
        if match:
            total_requests += 1
            data = match.groupdict()
            
            ip = data["ip"]
            status = int(data["status"])
            path = data["path"]
            raw_bytes = data["bytes"]
            byte_count = int(raw_bytes) if raw_bytes != "-" else 0
            
            total_bytes += byte_count
            status_counter[status] += 1
            ip_counter[ip] += 1
            endpoint_counter[path] += 1
            
    # Calculate error rates
    errors_4xx = sum(count for code, count in status_counter.items() if 400 <= code < 500)
    errors_5xx = sum(count for code, count in status_counter.items() if 500 <= code < 600)
    
    return {
        "total_requests": total_requests,
        "total_bandwidth_mb": round(total_bytes / (1024 * 1024), 3),
        "status_distribution": dict(status_counter),
        "error_rates": {
            "client_4xx": errors_4xx,
            "server_5xx": errors_5xx,
            "error_percentage": round(((errors_4xx + errors_5xx) / max(total_requests, 1)) * 100, 2),
        },
        "top_ips": ip_counter.most_common(5),
        "top_endpoints": endpoint_counter.most_common(5),
    }


if __name__ == "__main__":
    sample_logs = """192.168.1.10 - - [30/Oct/2026:14:02:11] "GET /api/v1/users HTTP/1.1" 200 4520
192.168.1.15 - - [30/Oct/2026:14:02:12] "POST /api/v1/login HTTP/1.1" 200 890
10.0.0.42 - - [30/Oct/2026:14:02:15] "GET /admin/dashboard HTTP/1.1" 403 320
192.168.1.10 - - [30/Oct/2026:14:02:18] "GET /images/logo.png HTTP/1.1" 200 152000
10.0.0.42 - - [30/Oct/2026:14:02:22] "GET /non-existent-page HTTP/1.1" 404 180"""

    report = analyze_logs(sample_logs)
    print("=" * 48)
    print("Access Log Executive Report")
    print("=" * 48)
    print(f"Total Requests: {report['total_requests']}")
    print(f"Status Codes:   {report['status_distribution']}")
    print(f"Top Endpoints:  {report['top_endpoints']}")
