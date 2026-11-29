<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Favorito extends Model
{
    use HasNamedPrimaryKey;

    use HasFactory;

    protected $table = 'favoritos';

    protected $primaryKey = 'id_favoritos';

    protected $fillable = [
        'user_id',
        'oferta_id',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function oferta()
    {
        return $this->belongsTo(Oferta::class, 'oferta_id');
    }
}
