#!/bin/bash
# 🔱 JesterNet Chronicler Watch Script
# Copyright (c) 2024 QUANTUM ENCODING LTD

echo "🔱 Starting JesterNet Chronicler in watch mode..."
echo "   Monitoring: $(pwd)"
echo "   Config: guardian.toml"
echo ""
echo "Press Ctrl+C to stop watching"
echo "-----------------------------------"

# Run the chronicler in watch mode
jesternet-chronicler watch . "$@"