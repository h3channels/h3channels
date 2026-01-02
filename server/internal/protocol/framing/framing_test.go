package framing

import (
	"bytes"
	"testing"
)

func TestReadWriteUvarint(t *testing.T) {
	tests := []uint64{0, 1, 127, 128, 255, 256, 65535, 4294967295}

	for _, v := range tests {
		var buf bytes.Buffer
		if err := WriteUvarint(&buf, v); err != nil {
			t.Fatalf("WriteUvarint failed: %v", err)
		}

		result, err := ReadUvarint(&buf)
		if err != nil {
			t.Fatalf("ReadUvarint failed: %v", err)
		}

		if result != v {
			t.Errorf("Expected %d, got %d", v, result)
		}
	}
}

