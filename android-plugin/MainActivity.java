package com.hvtraders.erp;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(HvPrint.class);
        super.onCreate(savedInstanceState);
    }
}
