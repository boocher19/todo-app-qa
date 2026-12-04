package com.example.todoapp;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Paint;
import android.os.Bundle;
import android.view.View;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONException;

public class TodoActivity extends Activity {

    static final String EXTRA_USERNAME = "username";
    private static final String KEY_TODOS = "todos";

    private EditText input;
    private LinearLayout list;
    private View emptyText;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_todo);

        input = findViewById(R.id.todo_input);
        list = findViewById(R.id.todo_list);
        emptyText = findViewById(R.id.empty_text);

        TextView welcome = findViewById(R.id.welcome_text);
        welcome.setText(getString(R.string.welcome, getIntent().getStringExtra(EXTRA_USERNAME)));

        findViewById(R.id.add_button).setOnClickListener(v -> addTodo());
        findViewById(R.id.logout_button).setOnClickListener(v -> {
            startActivity(new Intent(this, LoginActivity.class));
            finish();
        });

        loadTodos();
    }

    private void addTodo() {
        String title = input.getText().toString().trim();
        if (title.isEmpty()) {
            return;
        }
        addRow(title, false);
        input.setText("");
        saveTodos();
    }

    private void addRow(String title, boolean done) {
        View row = getLayoutInflater().inflate(R.layout.item_todo, list, false);

        CheckBox checkBox = row.findViewById(R.id.todo_checkbox);
        checkBox.setText(title);
        checkBox.setSaveEnabled(false);
        checkBox.setOnCheckedChangeListener((button, checked) -> {
            int flags = button.getPaintFlags();
            button.setPaintFlags(checked
                    ? flags | Paint.STRIKE_THRU_TEXT_FLAG
                    : flags & ~Paint.STRIKE_THRU_TEXT_FLAG);
        });
        checkBox.setChecked(done);
        checkBox.setOnClickListener(v -> saveTodos());

        View deleteButton = row.findViewById(R.id.delete_button);
        deleteButton.setContentDescription(getString(R.string.delete_item, title));
        deleteButton.setOnClickListener(v -> {
            list.removeView(row);
            updateEmptyText();
            saveTodos();
        });

        list.addView(row);
        updateEmptyText();
    }

    // 로그아웃하거나 앱을 꺼도 남도록 할 일을 폰에 저장한다
    private void saveTodos() {
        JSONArray todos = new JSONArray();
        for (int i = 0; i < list.getChildCount(); i++) {
            CheckBox checkBox = list.getChildAt(i).findViewById(R.id.todo_checkbox);
            todos.put(new JSONArray().put(checkBox.getText().toString()).put(checkBox.isChecked()));
        }
        getPreferences(MODE_PRIVATE).edit().putString(KEY_TODOS, todos.toString()).apply();
    }

    private void loadTodos() {
        try {
            JSONArray todos = new JSONArray(getPreferences(MODE_PRIVATE).getString(KEY_TODOS, "[]"));
            for (int i = 0; i < todos.length(); i++) {
                JSONArray todo = todos.getJSONArray(i);
                addRow(todo.getString(0), todo.getBoolean(1));
            }
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
    }

    private void updateEmptyText() {
        emptyText.setVisibility(list.getChildCount() == 0 ? View.VISIBLE : View.GONE);
    }
}
