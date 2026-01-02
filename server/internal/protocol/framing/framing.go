package framing

import (
	"encoding/binary"
	"io"

	"google.golang.org/protobuf/proto"
)

// ReadLengthPrefixed reads a length-prefixed protobuf message
func ReadLengthPrefixed(r io.Reader, msg proto.Message) error {
	// Read uvarint length
	var length uint64
	var shift uint
	for i := 0; i < 10; i++ { // max 10 bytes for uvarint
		b := make([]byte, 1)
		if _, err := r.Read(b); err != nil {
			return err
		}
		length |= uint64(b[0]&0x7F) << shift
		if b[0]&0x80 == 0 {
			break
		}
		shift += 7
	}

	// Read message bytes
	buf := make([]byte, length)
	if _, err := io.ReadFull(r, buf); err != nil {
		return err
	}

	// Unmarshal protobuf
	return proto.Unmarshal(buf, msg)
}

// WriteLengthPrefixed writes a length-prefixed protobuf message
func WriteLengthPrefixed(w io.Writer, msg proto.Message) error {
	// Marshal protobuf
	buf, err := proto.Marshal(msg)
	if err != nil {
		return err
	}

	// Write uvarint length
	length := uint64(len(buf))
	for length >= 0x80 {
		if _, err := w.Write([]byte{byte(length) | 0x80}); err != nil {
			return err
		}
		length >>= 7
	}
	if _, err := w.Write([]byte{byte(length)}); err != nil {
		return err
	}

	// Write message bytes
	_, err = w.Write(buf)
	return err
}

// ReadUvarint reads a uvarint from a reader
func ReadUvarint(r io.Reader) (uint64, error) {
	var result uint64
	var shift uint
	for i := 0; i < 10; i++ {
		b := make([]byte, 1)
		if _, err := r.Read(b); err != nil {
			return 0, err
		}
		result |= uint64(b[0]&0x7F) << shift
		if b[0]&0x80 == 0 {
			return result, nil
		}
		shift += 7
	}
	return 0, io.ErrUnexpectedEOF
}

// WriteUvarint writes a uvarint to a writer
func WriteUvarint(w io.Writer, v uint64) error {
	for v >= 0x80 {
		if _, err := w.Write([]byte{byte(v) | 0x80}); err != nil {
			return err
		}
		v >>= 7
	}
	_, err := w.Write([]byte{byte(v)})
	return err
}

// ReadFixed32 reads a fixed 32-bit integer (little-endian)
func ReadFixed32(r io.Reader) (uint32, error) {
	buf := make([]byte, 4)
	if _, err := io.ReadFull(r, buf); err != nil {
		return 0, err
	}
	return binary.LittleEndian.Uint32(buf), nil
}

// WriteFixed32 writes a fixed 32-bit integer (little-endian)
func WriteFixed32(w io.Writer, v uint32) error {
	buf := make([]byte, 4)
	binary.LittleEndian.PutUint32(buf, v)
	_, err := w.Write(buf)
	return err
}

