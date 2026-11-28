<?php

return [
    'integration_api_key' => env('INTEGRATION_API_KEY'),

    'ai' => [
        'provider' => env('AI_PROVIDER', 'gemini'),
        'gemini_api_key' => env('GEMINI_API_KEY'),
        'gemini_model' => env('GEMINI_MODEL', 'gemini-2.5-flash'),
        'openai_api_key' => env('OPENAI_API_KEY'),
        'openai_model' => env('OPENAI_MODEL', 'gpt-4o-mini'),
        'timeout' => (int) env('AI_TIMEOUT', 12),
    ],
];
