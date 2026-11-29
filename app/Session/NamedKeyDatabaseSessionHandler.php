<?php

namespace App\Session;

use Illuminate\Session\DatabaseSessionHandler;

class NamedKeyDatabaseSessionHandler extends DatabaseSessionHandler
{
    private const KEY = 'id_sessions';

    public function read($sessionId): string|false
    {
        $session = (object) $this->getQuery()->where(self::KEY, $sessionId)->first();

        if ($this->expired($session)) {
            $this->exists = true;

            return '';
        }

        if (isset($session->payload)) {
            $this->exists = true;

            return base64_decode($session->payload);
        }

        return '';
    }

    protected function performInsert($sessionId, $payload)
    {
        return $this->getQuery()->upsert(
            [self::KEY => $sessionId] + $payload,
            [self::KEY],
            array_keys($payload),
        );
    }

    protected function performUpdate($sessionId, $payload)
    {
        return $this->getQuery()->where(self::KEY, $sessionId)->update($payload);
    }

    public function destroy($sessionId): bool
    {
        $this->getQuery()->where(self::KEY, $sessionId)->delete();

        return true;
    }
}
