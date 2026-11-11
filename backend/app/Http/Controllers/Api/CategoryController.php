<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    public function index()
    {
        return Category::query()->orderBy('name')->get(['id', 'name']);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:100', 'unique:categories,name']]);

        return response()->json(Category::create($data), 201);
    }

    public function update(Request $request, Category $category): Category
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('categories', 'name')->ignore($category->id)],
        ]);

        $category->update($data);

        return $category;
    }

    public function destroy(Category $category)
    {
        abort_if($category->events()->exists(), 422, 'Esta categoria possui eventos e não pode ser removida.');

        $category->delete();

        return response()->json(['message' => 'Categoria removida com sucesso.']);
    }
}
