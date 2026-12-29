
from flask import Flask, request, jsonify
from flask_cors import CORS
import ipaddress

from scanner.port_scanner import (
    scan_port,
    identify_service,
    validate_ports
)

app = Flask(__name__)

CORS(app, origins=["http://localhost:5173"])


@app.route("/api/health", methods=["GET"])
def health():

    return jsonify({
        "status": "online",
        "message": "Network Scanner API is running"
    })


@app.route("/api/scan", methods=["POST"])
def start_scan():

    data = request.get_json(silent=True) or {}

    target = str(data.get("target", "")).strip()

    try:
        start_port = int(data.get("start_port", 1))
        end_port = int(data.get("end_port", 100))

    except (ValueError, TypeError):

        return jsonify({
            "error": "Ports must be valid numbers"
        }), 400

    try:
        ip = ipaddress.ip_address(target)

    except ValueError:

        return jsonify({
            "error": "Enter a valid IP address"
        }), 400

    if not (ip.is_private or ip.is_loopback):

        return jsonify({
            "error": "Only private or localhost IP addresses are allowed"
        }), 403

    if not validate_ports(start_port, end_port):

        return jsonify({
            "error": "Invalid port range"
        }), 400

    if end_port - start_port + 1 > 1024:

        return jsonify({
            "error": "Maximum 1024 ports per scan"
        }), 400

    results = []

    for port in range(start_port, end_port + 1):

        if scan_port(target, port):

            results.append({
                "port": port,
                "service": identify_service(port),
                "status": "Open"
            })

    return jsonify({
        "target": target,
        "ports_scanned": end_port - start_port + 1,
        "total_open": len(results),
        "results": results
    })


if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )

