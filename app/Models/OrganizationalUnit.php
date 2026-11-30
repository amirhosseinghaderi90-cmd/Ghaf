<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrganizationalUnit extends Model
{
    protected $table = 'Organizational_Unit';

    protected $fillable = [
        'unit_name',
    ];

    public function users() {
        return $this->hasMany(User::class, 'unit_id');
    }

    public function issues() {
        return $this->hasMany(Issue::class, 'unit_id');
    }
}
