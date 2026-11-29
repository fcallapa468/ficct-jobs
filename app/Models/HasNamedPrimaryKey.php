<?php

namespace App\Models;

trait HasNamedPrimaryKey
{
    public function getIdAttribute()
    {
        return $this->getKey();
    }

    public function attributesToArray()
    {
        $attributes = parent::attributesToArray();
        $key = $this->getKeyName();

        // Keep the existing id field in Inertia and API responses.
        if (array_key_exists($key, $attributes)) {
            $attributes['id'] = $attributes[$key];
            unset($attributes[$key]);
        }

        return $attributes;
    }
}
