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

public class TodoActivity extends Activity {

    static final String EXTRA_USERNAME = "username";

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
    }

    private void addTodo() {
        String title = input.getText().toString().trim();
        if (title.isEmpty()) {
            return;
        }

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

        View deleteButton = row.findViewById(R.id.delete_button);
        deleteButton.setContentDescription(getString(R.string.delete_item, title));
        deleteButton.setOnClickListener(v -> {
            list.removeViewAt(list.getChildCount() - 1);
            updateEmptyText();
        });

        list.addView(row);
        input.setText("");
        updateEmptyText();
    }

    private void updateEmptyText() {
        emptyText.setVisibility(list.getChildCount() == 0 ? View.VISIBLE : View.GONE);
    }
}
