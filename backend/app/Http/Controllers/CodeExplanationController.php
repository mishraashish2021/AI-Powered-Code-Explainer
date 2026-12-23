<?php

namespace App\Http\Controllers;

use App\Models\CodeExplanation;
use App\Services\CodeExplanationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Throwable;

class CodeExplanationController
{
    public function store(Request $request, CodeExplanationService $service): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'min:3', 'max:30000'],
            'language' => ['required', 'string', 'max:50'],
        ]);

        try {
            $result = $service->explain($data['code'], $data['language']);
        } catch (Throwable $e) {
            report($e);
            return response()->json([
                'message' => 'The explanation service is temporarily unavailable. Please try again.',
            ], 502);
        }

        $record = CodeExplanation::create([
            'language' => $data['language'],
            'source_code' => $data['code'],
            'result' => $result,
        ]);

        return response()->json(['id' => $record->id, 'language' => $record->language] + $result, 201);
    }

    public function index(): JsonResponse
    {
        return response()->json(
            CodeExplanation::query()->latest()->limit(25)->get()
                ->map(fn (CodeExplanation $item) => [
                    'id' => $item->id,
                    'language' => $item->language,
                    'code' => $item->source_code,
                    'result' => $item->result,
                    'created_at' => $item->created_at,
                ])
        );
    }
}
