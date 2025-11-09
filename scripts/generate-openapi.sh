#!/bin/bash

# Fetch the OpenAPI spec (assuming server is already running)
curl http://localhost:3000/api/v1/openapi.json > openapi-spec.json

# Generate the client
openapi --input ./openapi-spec.json --output ./src/client --client axios

# Clean up the generated spec file
rm openapi-spec.json
