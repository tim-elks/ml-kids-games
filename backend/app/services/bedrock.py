import os
import json
import boto3
from botocore.exceptions import ClientError

USE_MOCK = os.getenv("USE_MOCK_LLM", "true").lower() == "true"

BEDROCK_MODEL_ID = os.getenv("BEDROCK_MODEL_ID", "anthropic.claude-haiku-4-5-v1:0")
AWS_REGION = os.getenv("AWS_REGION", "us-east-1")


def invoke_llm(prompt: str) -> str:
    """Call Amazon Bedrock (Claude Haiku) or return a mock response locally."""
    if USE_MOCK:
        return f"[MOCK] Response to: {prompt}"

    client = boto3.client("bedrock-runtime", region_name=AWS_REGION)
    body = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 512,
        "messages": [{"role": "user", "content": prompt}],
    }
    try:
        response = client.invoke_model(
            modelId=BEDROCK_MODEL_ID,
            body=json.dumps(body),
            contentType="application/json",
            accept="application/json",
        )
        result = json.loads(response["body"].read())
        return result["content"][0]["text"]
    except ClientError as e:
        raise RuntimeError(f"Bedrock call failed: {e}") from e
