<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;
use JsonException;

class CodeExplanationService
{
    public function explain(string $code, string $language): array
    {
        $apiKey = config('services.groq.key');

        if (!$apiKey) {
            throw new RuntimeException('GROQ_API_KEY is not configured.');
        }

        $systemPrompt = <<<'PROMPT'
You are a careful senior software engineer explaining source code.

Explain only behavior supported by the supplied source code.
Do not invent runtime values, dependencies, or behavior.
If context is missing, clearly mention it.

Return valid JSON with exactly these keys:
{
  "summary": "2-4 plain-English sentences",
  "key_components": [
    {
      "name": "component name",
      "type": "function/class/variable/loop/etc.",
      "explanation": "what it does"
    }
  ],
  "time_complexity": "Estimated complexity or Unknown",
  "space_complexity": "Estimated complexity or Unknown",
  "potential_issues": ["potential issue"],
  "optimized_code": "optimized source code or null",
  "optimization_notes": "explanation of optimization"
}

Do not claim an optimization is equivalent unless you can establish it.
If no safe optimization is obvious, set optimized_code to null.
PROMPT;

        $response = Http::withToken($apiKey)
            ->acceptJson()
            ->timeout(45)
            ->post(
                rtrim(config('services.groq.base_url'), '/') . '/chat/completions',
                [
                    'model' => config('services.groq.model'),
                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => $systemPrompt,
                        ],
                        [
                            'role' => 'user',
                            'content' => "Language: {$language}\n\nSource code:\n{$code}",
                        ],
                    ],
                    'response_format' => [
                        'type' => 'json_object',
                    ],
                    'temperature' => 0.2,
                ]
            );

        if (!$response->successful()) {
            throw new RuntimeException(
                'Groq API request failed with status: ' . $response->status()
            );
        }

        $outputText = $response->json('choices.0.message.content');

        if (!is_string($outputText) || trim($outputText) === '') {
            throw new RuntimeException('The model returned no text output.');
        }

        try {
            $result = json_decode(
                $outputText,
                true,
                512,
                JSON_THROW_ON_ERROR
            );
        } catch (JsonException $e) {
            throw new RuntimeException('The model returned invalid JSON.', 0, $e);
        }

        if (
            !is_array($result) ||
            !isset($result['summary']) ||
            !is_string($result['summary']) ||
            !isset($result['key_components']) ||
            !is_array($result['key_components'])
        ) {
            throw new RuntimeException('The model response did not match the expected schema.');
        }

        return [
            'summary' => Str::limit(trim($result['summary']), 1800),
            'key_components' => $result['key_components'],
            'time_complexity' => (string) ($result['time_complexity'] ?? 'Unknown'),
            'space_complexity' => (string) ($result['space_complexity'] ?? 'Unknown'),
            'potential_issues' => is_array($result['potential_issues'] ?? null)
                ? $result['potential_issues']
                : [],
            'optimized_code' => !empty($result['optimized_code'])
                ? $result['optimized_code']
                : null,
            'optimization_notes' => (string) ($result['optimization_notes'] ?? ''),
        ];
    }
}
