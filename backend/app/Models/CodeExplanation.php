<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CodeExplanation extends Model
{
    protected $fillable = ['language', 'source_code', 'result'];

    protected $casts = ['result' => 'array'];
}
