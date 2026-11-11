<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CuratorController extends Controller
{
    public function index()
    {
        return User::query()
            ->where('role', 'curador')
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'is_active', 'created_at']);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $curator = User::create([...$data, 'role' => 'curador']);

        return response()->json(['user' => $curator], 201);
    }

    public function update(Request $request, User $curator)
    {
        abort_unless($curator->role === 'curador', 404);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($curator->id)],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        if (empty($data['password'])) {
            unset($data['password']);
        }

        $curator->update($data);

        return response()->json(['user' => $curator]);
    }

    public function destroy(User $curator)
    {
        abort_unless($curator->role === 'curador', 404);

        $curator->delete();

        return response()->json(['message' => 'Curador removido com sucesso.']);
    }

    public function setStatus(Request $request, User $curator)
    {
        abort_unless($curator->role === 'curador', 404);

        $data = $request->validate(['is_active' => ['required', 'boolean']]);
        $curator->update($data);

        return response()->json(['user' => $curator->only(['id', 'name', 'email', 'is_active'])]);
    }
}
