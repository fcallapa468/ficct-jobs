<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmpresaSeguidor extends Model
{
    use HasFactory;

    protected $table = 'empresa_seguidores';

    protected $fillable = [
        'user_id',
        'empresa_id',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function empresa()
    {
        return $this->belongsTo(Empresa::class);
    }
}
